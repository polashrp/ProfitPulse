import { useState } from "react";
import { useHabits, useCreateHabit } from "@/hooks/use-habits";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertHabitSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { z } from "zod";

const formSchema = insertHabitSchema.pick({ title: true, description: true });
type FormValues = z.infer<typeof formSchema>;

export default function Habits() {
  const { data: habits } = useHabits();
  const [open, setOpen] = useState(false);

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900">Habits</h1>
          <p className="text-slate-500">Manage your daily rituals.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full shadow-lg hover:shadow-primary/25">
              <Plus className="w-5 h-5 mr-2" />
              New Habit
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Create New Habit</DialogTitle>
            </DialogHeader>
            <CreateHabitForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {habits?.map((habit) => (
          <Card key={habit.id} className="p-6 flex items-start justify-between group hover:shadow-md transition-shadow">
            <div>
              <h3 className="text-lg font-semibold text-slate-800">{habit.title}</h3>
              <p className="text-slate-500 text-sm mt-1">{habit.description || "No description provided."}</p>
              
              <div className="flex items-center gap-4 mt-4">
                <div className="text-xs font-bold px-2 py-1 bg-slate-100 rounded-md text-slate-600">
                  Current Streak: {habit.streak} 🔥
                </div>
              </div>
            </div>
            
            <Button variant="ghost" size="icon" className="text-slate-300 hover:text-destructive hover:bg-destructive/10">
              <Trash2 className="w-4 h-4" />
            </Button>
          </Card>
        ))}

        {habits?.length === 0 && (
          <div className="text-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
            <h3 className="text-lg font-medium text-slate-700">No habits yet</h3>
            <p className="text-slate-500 mb-4">Start small with one simple habit.</p>
            <Button variant="outline" onClick={() => setOpen(true)}>Create Habit</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function CreateHabitForm({ onSuccess }: { onSuccess: () => void }) {
  const { mutate, isPending } = useCreateHabit();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  function onSubmit(values: FormValues) {
    mutate(values, {
      onSuccess: () => {
        form.reset();
        onSuccess();
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Habit Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Morning Meditation" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description (Optional)</FormLabel>
              <FormControl>
                <Input placeholder="Why is this important?" {...field} value={field.value || ''} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Creating..." : "Create Habit"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
