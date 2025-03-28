"use client"

import React, { useActionState, useState, useEffect } from "react";
import Link from "next/link";
import { Alert } from "@mui/material";
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import StartIcon from '@mui/icons-material/Start';
import LoginIcon from '@mui/icons-material/Login';
import { isVendor, login } from "@/app/api/actions/auth";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [state, loginAction] = useActionState(login, undefined)
    const [isValidating, setIsValidating] = useState(true)
    const router = useRouter()

    useEffect(() => {
        const checkVendorStatus = async () => {
            const vendor = await isVendor();
            if (vendor) {
                router.push('/pages/logout');
            }
            else {
                setIsValidating(false)
            }
        };

        checkVendorStatus();
    }, [router]);

    return (
        <div className="h-screen grid">
            {!isValidating && (<div className="relative justify-self-center self-center w-full max-w-md p-8 bg-white rounded-lg shadow-md">
                {state && (<Alert
                    className="absolute top-full left-0 right-0 mt-1 z-50"
                    severity="warning"
                    color="error"
                >
                    <b>{state.message}</b>
                </Alert>
                )}
                <form action={loginAction} className="space-y-4">
                    <div className="text-3xl font-semibold text-center text-primary">Prijava</div>
                    <div>
                        <div className="font-medium text-gray-700 mb-2"> Email </div>
                        <input
                            name="email"
                            type="email"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:border-primary focus:outline-none"
                            required
                        />
                    </div>
                    <div>
                        <div className="font-medium text-gray-700 mb-2"> Šifra </div>
                        <div className="relative">
                            <input
                                name="password"
                                type={showPassword ? "text" : "password"}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg hover:border-primary focus:outline-none"
                                required
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 pr-3 text-gray-500"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <VisibilityIcon /> : <VisibilityOffIcon />}
                            </button>
                        </div>
                    </div>

                    {/* <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="remember"
                                className="mr-2 h-4 w-4 accent-pink-800"
                            />
                            <label htmlFor="remember" className="text-gray-600">Remember me</label>
                        </div>
                        <Link href="/pages/forgot-password" className="text-pink-800 hover:underline">
                            Forgot password?
                        </Link>
                    </div> */}

                    <SubmitButton />

                    {/* <div className="text-center mt-6">
                        <span className="text-gray-600">Don't have an account? </span>
                        <Link href="/pages/register" className="text-pink-800 hover:underline font-semibold">
                            Sign up
                        </Link>
                    </div> */}
                </form >
            </div>)}
        </div>
    );
}
const SubmitButton = () => {
    const { pending } = useFormStatus()

    return (
        <button
            disabled={pending}
            type="submit"
            className="w-full bg-pink-800 hover:bg-pink-700 text-white font-medium text-lg py-3 rounded-lg hover:scale-105 active:scale-100 transition-transform duration-100 ease-linear flex items-center justify-center gap-2"
        >
            <div>Uloguj Se</div>
            <LoginIcon />
        </button>
    )
}

