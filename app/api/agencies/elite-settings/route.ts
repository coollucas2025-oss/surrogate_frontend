import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    // Get auth token from cookie
    const authToken = req.cookies.get('authToken')?.value;
    
    if (!authToken) {
      console.error("No auth token found in cookies");
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    
    // Forward the request to the backend API
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/agencies/elite-settings`;
    
    console.log("Sending GET request to backend API:", apiUrl);
    console.log("Using auth token:", authToken ? "Present" : "Missing");
    
    try {
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        }
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { message: "Unknown error" };
        }
        
        console.error("Backend error status:", response.status);
        console.error("Backend error data:", errorData);
        
        // If it's an authentication error, return a more specific message
        if (response.status === 401 || response.status === 403) {
          return NextResponse.json(
            { error: "You are not authorized to access elite settings. Please log in again." },
            { status: response.status }
          );
        }
        
        // If it's a not found error, return a more specific message
        if (response.status === 404) {
          return NextResponse.json(
            { error: "Agency profile not found. Please complete your profile setup first." },
            { status: response.status }
          );
        }
        
        // Handle specific error for Invalid profile ID
        if (
          errorData.error?.message === "Invalid profile ID" || 
          errorData.error === "Invalid profile ID" ||
          errorData.message === "Invalid profile ID"
        ) {
          console.log("Detected Invalid profile ID error");
          return NextResponse.json(
            { error: "Your agency profile could not be found. Please complete your profile setup first." },
            { status: 400 }
          );
        }
        
        return NextResponse.json(
          { error: errorData.message || errorData.error?.message || "Failed to fetch elite settings" },
          { status: response.status }
        );
      }

      const data = await response.json();
      return NextResponse.json(data);
    } catch (fetchError) {
      console.error("Fetch error:", fetchError);
      return NextResponse.json(
        { error: "Failed to connect to the backend server" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error fetching elite settings:", error);
    return NextResponse.json(
      { error: "An error occurred while fetching elite settings" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    // Get auth token from cookie
    const authToken = req.cookies.get('authToken')?.value;
    
    if (!authToken) {
      console.error("No auth token found in cookies");
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }
    
    // Parse request body
    let body;
    try {
      body = await req.json();
      console.log("Request body:", body);
    } catch (e) {
      console.error("Failed to parse request body:", e);
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }
    
    // Validate data
    if (body.countries && !Array.isArray(body.countries)) {
      return NextResponse.json(
        { error: "countries must be an array" },
        { status: 400 }
      );
    }
    
    if (body.surrogacyTypes && !Array.isArray(body.surrogacyTypes)) {
      return NextResponse.json(
        { error: "surrogacyTypes must be an array" },
        { status: 400 }
      );
    }
    
    // Forward the request to the backend API
    const apiUrl = `${process.env.NEXT_PUBLIC_API_URL}/agencies/elite-settings`;
    
    console.log("Sending PUT request to backend API:", apiUrl);
    console.log("Using auth token:", authToken ? "Present" : "Missing");
    
    try {
      const response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (e) {
          errorData = { message: "Unknown error" };
        }
        
        console.error("Backend error status:", response.status);
        console.error("Backend error data:", errorData);
        
        // If it's an authentication error, return a more specific message
        if (response.status === 401 || response.status === 403) {
          return NextResponse.json(
            { error: "You are not authorized to update elite settings. Please log in again." },
            { status: response.status }
          );
        }
        
        // If it's a not found error, return a more specific message
        if (response.status === 404) {
          return NextResponse.json(
            { error: "Agency profile not found. Please complete your profile setup first." },
            { status: response.status }
          );
        }
        
        // Handle specific error for Invalid profile ID
        if (
          errorData.error?.message === "Invalid profile ID" || 
          errorData.error === "Invalid profile ID" ||
          errorData.message === "Invalid profile ID"
        ) {
          console.log("Detected Invalid profile ID error");
          return NextResponse.json(
            { error: "Your agency profile could not be found. Please complete your profile setup first." },
            { status: 400 }
          );
        }
        
        return NextResponse.json(
          { error: errorData.message || errorData.error?.message || "Failed to update elite settings" },
          { status: response.status }
        );
      }

      const data = await response.json();
      console.log("Backend success response:", data);
      return NextResponse.json(data);
    } catch (fetchError) {
      console.error("Fetch error:", fetchError);
      return NextResponse.json(
        { error: "Failed to connect to the backend server" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error updating elite settings:", error);
    return NextResponse.json(
      { error: "An error occurred while updating elite settings" },
      { status: 500 }
    );
  }
} 