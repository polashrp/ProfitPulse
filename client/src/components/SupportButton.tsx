import { useState } from "react";
import { LifeBuoy, Phone, HeartHandshake, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";

export function SupportButton() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <motion.div
          className="fixed top-6 right-6 z-50 hidden md:block"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button 
            variant="outline" 
            className="rounded-full shadow-sm hover:shadow-md border-destructive/20 text-destructive hover:bg-destructive/5 hover:text-destructive gap-2 h-10 px-4"
          >
            <LifeBuoy className="w-4 h-4" />
            <span>Support</span>
          </Button>
        </motion.div>
      </DialogTrigger>

      {/* Mobile Floating Action Button variant */}
      <DialogTrigger asChild>
        <motion.button
          className="md:hidden fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-white shadow-md border border-destructive/20 flex items-center justify-center text-destructive"
          whileTap={{ scale: 0.9 }}
        >
          <LifeBuoy className="w-5 h-5" />
        </motion.button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-white">
        <div className="bg-destructive/5 p-6 border-b border-destructive/10">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-destructive/10 rounded-full text-destructive">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <DialogTitle className="text-xl font-display text-slate-800">Here to help</DialogTitle>
            </div>
            <p className="text-slate-500 text-sm">
              If you're feeling overwhelmed, these resources are available 24/7.
            </p>
          </DialogHeader>
        </div>
        
        <div className="p-6 space-y-4">
          <a 
            href="tel:988"
            className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100 group"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800">Crisis Lifeline</h4>
              <p className="text-sm text-slate-500">Call or text 988 anytime</p>
            </div>
          </a>

          <div className="bg-green-50/50 p-4 rounded-xl border border-green-100">
            <h4 className="font-semibold text-green-800 mb-2">Grounding Exercise</h4>
            <p className="text-sm text-green-700 leading-relaxed">
              Find 5 things you can see, 4 things you can touch, 3 things you can hear, 
              2 things you can smell, and 1 thing you can taste.
            </p>
          </div>
        </div>
        
        <div className="p-4 bg-slate-50 flex justify-end">
          <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
