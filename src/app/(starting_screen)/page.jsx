"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "./home.css";
import { getCurrentUser } from "@/config/auth-client";
import { Knock } from "@knocklabs/node";
import { BeatLoader } from "react-spinners";

export default function Home() {
  const [isSignedIn, setIsSignedIn] = useState(null);
  const router = useRouter();
  const knock = new Knock(process.env.NEXT_PUBLIC_KNOCK_SECRET);
  
  useEffect(() => {
    // Check if user is logged in using new auth system
    getCurrentUser()
      .then((user) => {
        if (user) {
          console.log("User identified:", { userId: user.User_ID, name: `${user.FName} ${user.LName}`, email: user.Email });
          setIsSignedIn(true);
          router.push("/homepage"); // Redirect to homepage on success
        } else {
          console.log("No user found, redirecting to sign-in.");
          setIsSignedIn(false);
          router.push("/sign_in");
        }
      })
      .catch((error) => {
        console.error("Error checking user:", error);
        setIsSignedIn(false);
        router.push("/sign_in");
      });
  }, [router]);

  const handleShopping = () => {
    router.push("/homepage");
  };

  if (isSignedIn === null) {
    return (
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "white",
          zIndex: 9999,
        }}
      >
        <div
          style={{
            marginBottom: "20px",
            fontSize: "20px",
            animation: "fade 1s infinite",
          }}
        >
          MyAnimeShop
        </div>
        <BeatLoader loading={!isSignedIn} size={10} color="#36d7b7" />
      </div>
    );
  }

  if (isSignedIn) {
    return null; // or redirect to homepage
  }

  return (
    <div className="home">
      <div className="content">
        <p>Content</p>
        <button onClick={handleShopping}>Shopping</button>
      </div>
    </div>
  );
}
