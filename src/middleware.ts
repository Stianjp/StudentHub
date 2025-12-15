import { type CookieOptions, createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { isAdminEmail } from "@/lib/auth";

const LOGIN_PATH = "/login";
const REGISTER_PATH = "/register";
const FORGOT_PASSWORD_PATH = "/forgot-password";
const CHANGE_PASSWORD_PATH = "/change-password";
const PROTECTED_PREFIXES = ["/admin"];

export async function middleware(req: NextRequest) {
  const requestUrl = new URL(req.url);
  const pathname = requestUrl.pathname;

  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  const isAuthRoute =
    pathname.startsWith(LOGIN_PATH) ||
    pathname.startsWith(REGISTER_PATH) ||
    pathname.startsWith(FORGOT_PASSWORD_PATH) ||
    pathname.startsWith(CHANGE_PASSWORD_PATH);

  if (!isProtected && isAuthRoute) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: req.headers
    }
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      get(name: string) {
        return req.cookies.get(name)?.value;
      },
      set(name: string, value: string, options: CookieOptions) {
        req.cookies.set({ name, value });
        response.cookies.set({ name, value, ...options });
      },
      remove(name: string, options: CookieOptions) {
        req.cookies.set({ name, value: "" });
        response.cookies.set({ name, value: "", ...options });
      }
    }
  });

  const {
    data: { session }
  } = await supabase.auth.getSession();

  if (!session && isProtected) {
    const redirectTo = `${LOGIN_PATH}?redirect=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(new URL(redirectTo, requestUrl.origin));
  }

  const user = session?.user;
  const mustChange = user?.user_metadata?.must_change_password;

  if (mustChange && !pathname.startsWith(CHANGE_PASSWORD_PATH)) {
    const redirectTo = `${CHANGE_PASSWORD_PATH}?redirect=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(new URL(redirectTo, requestUrl.origin));
  }

  if (isProtected && user && !isAdminEmail(user.email)) {
    const redirectTo = `${LOGIN_PATH}?error=forbidden`;
    return NextResponse.redirect(new URL(redirectTo, requestUrl.origin));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"]
};
