import { useEffect } from "react";
import { useGoals } from "@/hooks/use-goals";
import { useHabits, useCompleteHabit } from "@/hooks/use-habits";
import { useActivities } from "@/hooks/use-activities";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Activity, Flame, CheckCircle2, Circle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { data: goals, isLoading: isLoadingGoals } = useGoals();
  const { data: habits, isLoading: isLoadingHabits } = useHabits();
  const { data: activities, isLoading: isLoadingActivities } = useActivities();
  const { mutate: completeHabit } = useCompleteHabit();
  const { toast } = useToast();

  // Redirect to onboarding if no goals exist
  useEffect(() => {
    if (!isLoadingGoals && goals && goals.length === 0) {
      setLocation("/onboarding");
    }
  }, [goals, isLoadingGoals, setLocation]);

  // Smart Nudge Simulation
  useEffect(() => {
    const timer = setTimeout(() => {
      if (habits && habits.some(h => !h.completedToday)) {
        toast({
          title: "Mindful Moment 🌱",
          description: "Take a break and complete one of your daily habits.",
          className: "bg-white border-primary/20 shadow-lg",
        });
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [habits, toast]);

  if (isLoadingGoals || isLoadingHabits) {
    return <DashboardSkeleton />;
  }

  const completedCount = habits?.filter(h => h.completedToday).length || 0;
  const totalHabits = habits?.length || 0;
  const progress = totalHabits > 0 ? (completedCount / totalHabits) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header>
        <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900 mb-2">
          Good Morning
        </h1>
        <p className="text-slate-500">Here's your mindful progress for today.</p>
      </header>

      {/* Daily Progress */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800">Daily Habits</h2>
          <span className="text-sm font-medium text-slate-500">
            {completedCount}/{totalHabits} completed
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden mb-6">
          <motion.div 
            className="h-full bg-gradient-to-r from-primary to-accent"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>

        <div className="grid gap-4">
          {habits?.map((habit) => (
            <motion.div 
              key={habit.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.01 }}
            >
              <Card className="p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow border-slate-100">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => completeHabit(habit.id)}
                    disabled={!!habit.completedToday}
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300",
                      habit.completedToday 
                        ? "bg-primary text-white scale-110" 
                        : "bg-slate-50 text-slate-300 hover:bg-slate-100 hover:text-primary"
                    )}
                  >
                    {habit.completedToday ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </button>
                  <div>
                    <h3 className={cn(
                      "font-semibold text-slate-800 transition-all",
                      habit.completedToday && "line-through text-slate-400"
                    )}>
                      {habit.title}
                    </h3>
                    <p className="text-xs text-slate-400">{habit.description}</p>
                  </div>
                </div>
                
                {(habit.streak ?? 0) > 0 && (
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-bold">
                    <Flame className="w-3.5 h-3.5 fill-orange-600" />
                    <span>{habit.streak ?? 0}</span>
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
          {habits?.length === 0 && (
            <div className="text-center p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <p className="text-slate-500 mb-4">No habits yet.</p>
              <Button asChild variant="outline">
                <a href="/habits">Create your first habit</a>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Micro Routines */}
      <section>
        <h2 className="text-xl font-bold text-slate-800 mb-4">Quick Activities</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoadingActivities ? (
             Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
          ) : activities?.map((activity) => (
            <Card 
              key={activity.id}
              className="p-4 flex flex-col justify-between aspect-square hover:bg-primary/5 hover:border-primary/20 transition-colors cursor-pointer group"
            >
              <div className="p-2 w-fit rounded-lg bg-blue-50 text-blue-600 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 leading-tight mb-1">{activity.title}</h4>
                <p className="text-xs text-slate-500">{Math.floor((activity.durationSeconds || 120)/60)} min</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Goals Overview */}
      <section>
        <h2 className="text-xl font-bold text-slate-800 mb-4">Your Focus</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {goals?.map((goal) => (
            <Card key={goal.id} className="p-5 bg-gradient-to-br from-white to-slate-50 border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-1">{goal.title}</h3>
              <p className="text-sm text-slate-500">{goal.description}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="space-y-2">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-5 w-1/2" />
      </div>
      <div className="space-y-4">
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-20 w-full rounded-xl" />
      </div>
    </div>
  );
}
