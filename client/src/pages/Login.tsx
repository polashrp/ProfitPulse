import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, ArrowRight } from "lucide-react";

export default function Login() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-lg text-primary mb-6">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mb-2">ZenPath</h1>
          <p className="text-lg text-slate-500">
            Your mindful companion for daily habits and emotional well-being.
          </p>
        </div>

        <Card className="p-8 shadow-xl border-none">
          <div className="space-y-4">
            <Button 
              className="w-full h-12 text-lg font-medium" 
              onClick={() => window.location.href = "/api/login"}
            >
              Sign In with Replit
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            
            <p className="text-center text-sm text-slate-400 mt-4">
              Secure authentication powered by Replit.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
