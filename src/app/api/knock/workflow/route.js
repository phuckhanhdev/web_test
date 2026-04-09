import { NextResponse } from "next/server";
import { verifyToken } from "@/config/auth";
import { Knock } from "@knocklabs/node";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

const knockClient = new Knock(process.env.NEXT_PUBLIC_KNOCK_SECRET);

export async function POST(req) {
  try {
    // Get token from cookie
    const token = req.cookies.get("auth-token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    // Verify token
    const decoded = verifyToken(token);
    
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { error: "Invalid token" },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await req.json();
    const { workflowKey, recipients, actor, data, channelData } = body;

    if (!workflowKey || !recipients || !Array.isArray(recipients)) {
      return NextResponse.json(
        { error: "Missing required fields: workflowKey, recipients" },
        { status: 400 }
      );
    }

    // Ensure all recipients are identified in Knock before triggering workflow
    // This is critical - users must exist in Knock to receive notifications
    try {
      for (const recipientId of recipients) {
        try {
          await knockClient.users.identify(recipientId, {});
          console.log(`Recipient ${recipientId} identified in Knock`);
        } catch (identifyError) {
          console.warn(`Warning: Could not identify recipient ${recipientId} in Knock:`, identifyError?.message || identifyError);
          // Continue anyway - user might already exist
        }
      }
    } catch (identifyAllError) {
      console.warn("Warning: Error identifying recipients in Knock:", identifyAllError?.message || identifyAllError);
      // Continue anyway - try to trigger workflow
    }

    // Trigger the workflow
    try {
      console.log(`Triggering workflow '${workflowKey}':`, {
        recipients,
        actor: actor || decoded.userId,
        recipientCount: recipients.length,
        // Debug: Log what we're sending to help match with navbar userId
        recipientDetails: recipients,
      });
      const result = await knockClient.workflows.trigger(workflowKey, {
        recipients,
        actor: actor || decoded.userId,
        data: data || {},
        ...(channelData && { channel_data: channelData }),
      });

      console.log(`Workflow '${workflowKey}' triggered successfully:`, {
        workflowRunId: result.workflow_run_id,
        recipients: recipients.length,
      });
      
      return NextResponse.json({
        success: true,
        workflowId: result.workflow_run_id,
      });
    } catch (workflowError) {
      console.error(`Error triggering workflow '${workflowKey}':`, {
        error: workflowError?.message || workflowError?.toString(),
        status: workflowError?.status || workflowError?.response?.status,
        recipients,
      });
      
      const errorStatus = workflowError?.status || workflowError?.response?.status;
      const errorMessage = workflowError?.message || workflowError?.toString();
      
      return NextResponse.json(
        { 
          error: "Failed to trigger workflow",
          details: errorMessage,
          status: errorStatus || 500
        },
        { status: errorStatus || 500 }
      );
    }
  } catch (error) {
    console.error("Knock workflow trigger error:", error);
    return NextResponse.json(
      { 
        error: "Failed to trigger workflow",
        details: process.env.NODE_ENV === "development" ? error.message : undefined
      },
      { status: 500 }
    );
  }
}

