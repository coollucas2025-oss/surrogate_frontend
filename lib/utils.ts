import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs) => {
  return twMerge(clsx(inputs));
};

// is parent active
export const isParentActive = (dropdown, path) => {
  return dropdown.some((item) => item.href === path);
};

// data url to file
export const dataURLToFile = (dataUrl, fileName) => {
  try {
    if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.includes(",")) {
      throw new Error("Invalid data URL format");
    }

    const arr = dataUrl.split(",");

    if (arr.length < 2) {
      throw new Error("Invalid data URL format: missing comma separator");
    }

    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch || !mimeMatch[1]) {
      throw new Error("Invalid data URL format: cannot determine MIME type");
    }

    const mime = mimeMatch[1];

    try {
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new File([u8arr], fileName, { type: mime });
    } catch (e) {
      throw new Error(`Failed to decode base64 data: ${e.message}`);
    }
  } catch (error) {
    console.error("Error in dataURLToFile:", error);
    throw error;
  }
};

// get time based message
export const getTimeBasedMessage = () => {
  const now = new Date();
  const hour = now.getHours();

  if (hour >= 5 && hour < 12) {
    return "Good morning,";
  } else if (hour >= 12 && hour < 18) {
    return "Good afternoon,";
  } else if (hour >= 18 && hour < 21) {
    return "Good evening,";
  } else {
    return "Good night,";
  }
};

// react-select style
export const reactSelectStyle = {
  control: (base, state) => ({
    ...base,
    minHeight: "48px",
    borderColor: "#D0D5DD",
    boxShadow: state.isFocused ? "none" : base.boxShadow,
    "&:hover": {
      borderColor: "#D0D5DD",
    },
  }),
  option: (base, { data, isFocused, isSelected }) => ({
    ...base,
    backgroundColor: isSelected ? "#F4F4F4" : isFocused ? "#EAEAEA" : "transparent",
    color: isSelected ? "#002D40" : "#B0B0B0",
    padding: 16,
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: "#fff",
    position: "absolute",
    width: "100%",
    zIndex: 1000,
    maxHeight: "200px",
  }),
  menuList: (base) => ({
    ...base,
    maxHeight: "200px",
    overflowY: "auto",
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 9999,
    pointerEvents: "auto",
  }),
  singleValue: (styles) => ({
    ...styles,
    color: "#002D40",
  }),
  indicatorsContainer: (base, state) =>
    base.isMulti
      ? {
          ...base,
          visibility: "hidden",
        }
      : null,
};

export const urlRegex = new RegExp(/((http|https):\/\/[a-zA-Z0-9\-.]+\.[a-zA-Z]{2,3}(\/\S*)?)/);

export const emailRegex = new RegExp(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);

export const phoneRegex = new RegExp(
  /(\d{3}[-\.\s]??\d{3}[-\.\s]??\d{4}|\(\d{3}\)\s*\d{3}[-\.\s]??\d{4}|\d{3}[-\.\s]??\d{4})/
);

export const atRegex = new RegExp(/(@)/);

export const getPlanName = (plan) => {
  switch (plan) {
    case "FREE":
      return "Free Plan";
    case "PREMIUM":
    case "VERIFIED":
      return "Premium Plan";
    case "ELITE":
      return "Elite Plan";
  }
};
