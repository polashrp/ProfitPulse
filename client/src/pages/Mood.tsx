import { useMemo } from "react";
import { useMoodLogs, useCreateMoodLog } from "@/hooks/use-moods";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMoodLogSchema } from "@shared/schema";
import { z } from "zod";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Smile, Meh, Frown, Angry, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { format, subDays, isSameDay } from "date-fns";

const MOODS = [
  { emoji: "🤬", rating: 1, label: "Angry", icon: Angry },
  { emoji: "🌧️", rating: 2, label: "Sad", icon: Frown },
  { emoji: "😐", rating: 3, label: "Neutral", icon: Meh },
  { emoji: "🙂", rating: 4, label: "Good", icon: Smile },
  { emoji: "🌞", rating: 5, label: "Great", icon: Sun },
];

const formSchema = insertMoodLogSchema.pick({ emoji: true, rating: true, note: true });
type FormValues = z.infer<typeof formSchema>;

export default function Mood() {
  const { data: moodLogs } = useMoodLogs();

  // Process data for chart - last 7 days
  const chartData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i));
    
    return days.map(day => {
      // Find average mood for this day
      const daysLogs = moodLogs?.filter(log => 
        log.createdAt && isSameDay(new Date(log.createdAt), day)
      );
      
      const avgRating = daysLogs && daysLogs.length > 0 
        ? daysLogs.reduce((acc, curr) => acc + curr.rating, 0) / daysLogs.length 
        : null;

      return {
        date: format(day, "EEE"), // Mon, Tue...
        rating: avgRating
      };
    });
  }, [moodLogs]);

  return (
    <div className="max-w-4xl mx-auto pb-20 space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-slate-900">Mood Journal</h1>
        <p className="text-slate-500">Track your emotional well-being.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Logger */}
        <section>
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">How are you feeling?</h2>
            <MoodForm />
          </Card>
        </section>

        {/* Chart */}
        <section>
          <Card className="p-6 h-full flex flex-col">
            <h2 className="text-xl font-bold mb-6">Weekly Trend</h2>
            <div className="flex-1 min-h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    domain={[0, 5]} 
                    hide 
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                    cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="rating" 
                    stroke="hsl(173, 58%, 39%)" 
                    strokeWidth={3} 
                    dot={{ fill: 'white', stroke: 'hsl(173, 58%, 39%)', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: 'hsl(173, 58%, 39%)' }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </section>
      </div>

      {/* Recent Logs */}
      <section>
        <h2 className="text-xl font-bold mb-4">Recent Entries</h2>
        <div className="grid gap-4">
          {moodLogs?.slice(0, 5).map((log) => (
            <Card key={log.id} className="p-4 flex gap-4 items-start">
              <div className="text-2xl bg-slate-50 p-2 rounded-xl">{log.emoji}</div>
              <div>
                <p className="text-slate-800">{log.note || "No note added."}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {log.createdAt && format(new Date(log.createdAt), "MMM d, h:mm a")}
                </p>
              </div>
            </Card>
          ))}
          {moodLogs?.length === 0 && (
            <p className="text-slate-500 italic">No mood logs yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function MoodForm() {
  const { mutate, isPending } = useCreateMoodLog();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      rating: 3,
      note: "",
      emoji: "😐"
    },
  });

  function onSubmit(values: FormValues) {
    mutate(values, {
      onSuccess: () => {
        form.reset({ rating: 3, note: "", emoji: "😐" });
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="rating"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Mood</FormLabel>
              <FormControl>
                <div className="flex justify-between gap-2">
                  {MOODS.map((mood) => {
                    const isSelected = field.value === mood.rating;
                    return (
                      <button
                        key={mood.rating}
                        type="button"
                        onClick={() => {
                          form.setValue("rating", mood.rating);
                          form.setValue("emoji", mood.emoji);
                        }}
                        className={cn(
                          "flex-1 aspect-square rounded-xl flex flex-col items-center justify-center gap-1 transition-all",
                          isSelected 
                            ? "bg-primary text-white shadow-lg scale-105" 
                            : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                        )}
                      >
                        <span className="text-2xl">{mood.emoji}</span>
                      </button>
                    );
                  })}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="note"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Note (Optional)</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="What made you feel this way?" 
                  className="resize-none h-24 bg-slate-50 border-slate-200 focus:bg-white"
                  {...field} 
                  value={field.value || ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? "Logging..." : "Log Mood"}
        </Button>
      </form>
    </Form>
  );
}
