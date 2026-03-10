"use client";

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { motion } from "framer-motion";

export default function LoginPage() {
  const router = useRouter();
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      // Error is handled by useAuth
    }
  };

  return (
    <div className="flex min-h-screen bg-white font-premium">
      {/* Left Panel - Branding */}
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="hidden lg:flex flex-col justify-center items-center w-1/2 bg-baznas-green p-16 text-white min-h-screen"
      >
        <div className="flex flex-col items-center gap-0 text-center">
          <div className="logo-baznas">
            <Image
              src="/images/Logo-BAZNAS-RI-Putih-01.png"
              alt="BAZNAS Logo"
              width={400}
              height={400}
            />
          </div>
          <div className="max-w-md mx-auto text-center space-y-4 pt-4">
            <p className="text-lg leading-relaxed opacity-80">
              Sistem Manajemen Zakat Terpadu. Kelola zakat, infak, dan sedekah dengan lebih efisien melalui sistem otomasi kami yang modern dan aman.
            </p>
          </div>
        </div>

        <div className="absolute bottom-12 left-12 right-12 text-sm opacity-60 text-center">
          © 2024 Badan Amil Zakat Nasional. All rights reserved.
        </div>
      </motion.div>

      {/* Right Panel - Form */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 bg-zinc-50 lg:bg-white min-h-screen"
      >
        <div className="w-full max-w-sm space-y-10">
          {/* Logo Mobile & Header */}
          <div className="flex flex-col items-center text-center space-y-4">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Image
                src="/images/Teks-BAZNAS-01.png"
                alt="BAZNAS Teks"
                width={180}
                height={50}
                className="object-contain"
              />
            </motion.div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Sign In</h2>
              <p className="text-sm text-zinc-400 font-medium">Silakan masuk ke akun Anda untuk melanjutkan</p>
            </div>
          </div>

          {/* Login Card */}
          <Card className="bg-baznas-green-20/30 border-0 shadow-xl p-6 md:p-8 rounded-2xl">
            <form className="space-y-5" onSubmit={handleLogin}>
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email anda"
                className="bg-white border-0 focus:ring-2 focus:ring-baznas-green focus:outline-none shadow-sm"
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password anda"
                className="bg-white border-0 focus:ring-2 focus:ring-baznas-green focus:outline-none shadow-sm"
              />
              {error && <p className="text-red-500 text-sm mt-2">{error}</p>}

              <div className="pt-3">
                <Button disabled={loading} type="submit" className="w-full text-sm font-bold tracking-wide shadow-lg shadow-baznas-green/20 hover:bg-baznas-green-125 transition-all">
                  {loading ? "Signing in..." : "Sign In to Account"}
                </Button>
              </div>
            </form>
          </Card>

          {/* Additional Links */}
          <div className="text-center space-y-4">
            <button 
              className="text-xs font-bold text-baznas-green hover:underline underline-offset-4 transition-all opacity-80 hover:opacity-100"
              suppressHydrationWarning={true}
            >
              Lupa Password?
            </button>
          </div>

          {/* Footer Mobile */}
          <div className="lg:hidden text-center text-xs text-zinc-400">
            © 2024 Badan Amil Zakat Nasional. All rights reserved.
          </div>
        </div>
      </motion.div>
    </div>
  );
}
