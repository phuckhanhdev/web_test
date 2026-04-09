import jwt from "jsonwebtoken";
import crypto from "crypto";
import connectToDatabase from "./db";

const db = connectToDatabase();
const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-this-in-production";

/**
 * Generate a verification code (6 digits)
 */
export function generateVerificationCode() {
  return crypto.randomInt(100000, 999999).toString();
}

/**
 * Create a JWT token for user session
 */
export function createToken(userId, email) {
  return jwt.sign(
    { userId, email, iat: Math.floor(Date.now() / 1000) },
    JWT_SECRET,
    { expiresIn: "30d" }
  );
}

/**
 * Verify a JWT token
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Hash password using crypto (simple hash for now)
 * In production, consider using bcrypt
 */
export function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

/**
 * Verify password
 */
export function verifyPassword(password, hashedPassword) {
  return hashPassword(password) === hashedPassword;
}

/**
 * Store verification code in database
 */
export function storeVerificationCode(email, code) {
  return new Promise((resolve, reject) => {
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    const sql = `
      INSERT INTO VERIFICATION_CODES (email, code, expires_at) 
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE code = ?, expires_at = ?
    `;
    
    db.query(sql, [email, code, expiresAt, code, expiresAt], (err, result) => {
      if (err) {
        console.error("Error storing verification code:", err);
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
}

/**
 * Verify code from database
 */
export function verifyCode(email, code, shouldDelete = true) {
  return new Promise((resolve, reject) => {
    // Test portal code - always valid
    if (code === "000000") {
      resolve(true);
      return;
    }
    
    const sql = `
      SELECT * FROM VERIFICATION_CODES 
      WHERE email = ? AND code = ? AND expires_at > NOW()
    `;
    
    db.query(sql, [email, code], (err, result) => {
      if (err) {
        reject(err);
      } else {
        if (result && result.length > 0) {
          // Only delete code if shouldDelete is true (when actually creating account)
          if (shouldDelete && code !== "000000") {
            // Delete used code
            const deleteSql = `DELETE FROM VERIFICATION_CODES WHERE email = ? AND code = ?`;
            db.query(deleteSql, [email, code]);
          }
          resolve(true);
        } else {
          resolve(false);
        }
      }
    });
  });
}

/**
 * Get user by email
 */
export function getUserByEmail(email) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM USER WHERE Email = ?`;
    db.query(sql, [email], (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result && result.length > 0 ? result[0] : null);
      }
    });
  });
}

/**
 * Get user by ID
 */
export function getUserById(userId) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM USER WHERE User_ID = ?`;
    db.query(sql, [userId], (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result && result.length > 0 ? result[0] : null);
      }
    });
  });
}

/**
 * Create new user
 */
export function createUser(email, hashedPassword, userData) {
  return new Promise((resolve, reject) => {
    const userId = crypto.randomUUID();
    const sql = `
      INSERT INTO USER (User_ID, Email, Password, FName, LName, Phone_Number, Date_of_birth, Email_Verified)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `;
    
    db.query(
      sql,
      [
        userId,
        email,
        hashedPassword,
        userData.FName || "",
        userData.LName || "",
        userData.Phone_Number || "",
        userData.Date_of_birth || null,
      ],
      (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve({ userId, email });
        }
      }
    );
  });
}

/**
 * Update user password
 */
export function updateUserPassword(email, hashedPassword) {
  return new Promise((resolve, reject) => {
    const sql = `UPDATE USER SET Password = ? WHERE Email = ?`;
    db.query(sql, [hashedPassword, email], (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
}
