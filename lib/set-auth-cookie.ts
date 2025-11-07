import { setCookie } from "cookies-next";

function setAuthCookie(value, days = 7) {
  setCookie("auth", JSON.stringify(value), {
    expires: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
}

export default setAuthCookie;
