import { WorkflowRun } from "@/types/dashboard";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

interface PipelineChartsProps {
  runs: WorkflowRun[];
}

const PipelineCharts = ({ runs }: PipelineChartsProps) => {
  const successCount = runs.filter(r => r.status === "success").length;
  const failCount = runs.filter(r => r.status === "failure").length;
  const runningCount = runs.filter(r => r.status === "in_progress").length;

  const pieData = [
    { name: "Success", value: successCount, color: "hsl(142, 76%, 36%)" },
    { name: "Failed", value: failCount, color: "hsl(0, 72%, 51%)" },
    { name: "Running", value: runningCount, color: "hsl(200, 80%, 50%)" },
  ].filter(d => d.value > 0);

  const barData = runs
    .filter(r => r.duration > 0)
    .slice(0, 6)
    .map(r => ({
      name: r.commit_sha,
      duration: r.duration,
      fill: r.status === "success" ? "hsl(142, 76%, 36%)" : r.status === "failure" ? "hsl(0, 72%, 51%)" : "hsl(200, 80%, 50%)",
    }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="rounded-lg border border-border bg-card p-4">
        <h4 className="text-sm font-medium text-muted-foreground mb-3">Status Distribution</h4>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={45} outerRadius={70} strokeWidth={0}>
              {pieData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-2">
          {pieData.map(d => (
            <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
              {d.name} ({d.value})
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-4">
        <h4 className="text-sm font-medium text-muted-foreground mb-3">Build Duration (seconds)</h4>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={barData}>
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(215, 12%, 50%)" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: "hsl(215, 12%, 50%)" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(220, 14%, 14%)", borderRadius: "8px", fontSize: "12px" }}
              labelStyle={{ color: "hsl(210, 20%, 92%)" }}
            />
            <Bar dataKey="duration" radius={[4, 4, 0, 0]}>
              {barData.map((entry, i) => (
                <Cell key={i} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PipelineCharts;
