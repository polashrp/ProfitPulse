import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useCreateGoal } from "@/hooks/use-goals";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const SUGGESTED_GOALS = [
  { 
    id: "stress", 
    title: "Reduce Stress", 
    description: "Find calm in daily chaos through mindfulness.",
    icon: "🍃"
  },
  { 
    id: "sleep", 
    title: "Better Sleep", 
    description: "Build a winding down routine for restful nights.",
    icon: "🌙"
  },
  { 
    id: "fitness", 
    title: "Build Fitness Habits", 
    description: "Consistent movement for a healthier body.",
    icon: "🏃"
  },
  { 
    id: "focus", 
    title: "Improve Focus", 
    description: "Deep work sessions and reduced distractions.",
    icon: "🎯"
  },
];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const { mutateAsync: createGoal, isPending } = useCreateGoal();
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);

  const toggleGoal = (id: string) => {
    setSelectedGoals(prev => 
      prev.includes(id) 
        ? prev.filter(g => g !== id) 
        : [...prev, id]
    );
  };

  const handleContinue = async () => {
    try {
      // Create selected goals
      await Promise.all(
        selectedGoals.map(goalId => {
          const goal = SUGGESTED_GOALS.find(g => g.id === goalId);
          if (!goal) return null;
          return createGoal({
            title: goal.title,
            description: goal.description
          });
        })
      );
      
      // Also create a default goal if none selected just so they have something?
      // Or just proceed.
      setLocation("/");
    } catch (error) {
      console.error("Failed to create goals", error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full"
      >
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 text-primary mb-6">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-4xl font-display font-bold text-slate-900 mb-4">
            Welcome to ZenPath
          </h1>
          <p className="text-xl text-slate-500 max-w-lg mx-auto">
            Let's start by choosing what matters most to you right now.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {SUGGESTED_GOALS.map((goal) => {
            const isSelected = selectedGoals.includes(goal.id);
            return (
              <motion.div
                key={goal.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Card 
                  onClick={() => toggleGoal(goal.id)}
                  className={cn(
                    "p-6 cursor-pointer border-2 transition-all duration-200 h-full relative overflow-hidden",
                    isSelected 
                      ? "border-primary bg-primary/5 shadow-md" 
                      : "border-transparent shadow-sm hover:shadow-md bg-white hover:border-slate-200"
                  )}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-3xl" role="img" aria-label={goal.title}>{goal.icon}</span>
                    <div className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors",
                      isSelected ? "bg-primary border-primary" : "border-slate-200"
                    )}>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{goal.title}</h3>
                  <p className="text-sm text-slate-500">{goal.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <Button 
            size="lg" 
            onClick={handleContinue}
            disabled={selectedGoals.length === 0 || isPending}
            className="px-10 py-6 text-lg rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
          >
            {isPending ? "Setting up..." : "Begin Journey"}
            {!isPending && <ArrowRight className="ml-2 w-5 h-5" />}
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
