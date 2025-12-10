"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import { useIsMobile } from "@/hooks/use-mobile"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group"
// Static data for demonstration - replace with real API data
const chartData = [
  { date: "2024-04-01", quizzes: 12, tips: 8 },
  { date: "2024-04-02", quizzes: 9, tips: 18 },
  { date: "2024-04-03", quizzes: 16, tips: 12 },
  { date: "2024-04-04", quizzes: 24, tips: 26 },
  { date: "2024-04-05", quizzes: 37, tips: 29 },
  { date: "2024-04-06", quizzes: 30, tips: 34 },
  { date: "2024-04-07", quizzes: 24, tips: 18 },
  { date: "2024-04-08", quizzes: 40, tips: 32 },
  { date: "2024-04-09", quizzes: 5, tips: 11 },
  { date: "2024-04-10", quizzes: 26, tips: 19 },
  { date: "2024-04-11", quizzes: 32, tips: 35 },
  { date: "2024-04-12", quizzes: 29, tips: 21 },
  { date: "2024-04-13", quizzes: 34, tips: 38 },
  { date: "2024-04-14", quizzes: 13, tips: 22 },
  { date: "2024-04-15", quizzes: 12, tips: 17 },
  { date: "2024-04-16", quizzes: 13, tips: 19 },
  { date: "2024-04-17", quizzes: 44, tips: 36 },
  { date: "2024-04-18", quizzes: 36, tips: 41 },
  { date: "2024-04-19", quizzes: 24, tips: 18 },
  { date: "2024-04-20", quizzes: 8, tips: 15 },
  { date: "2024-04-21", quizzes: 13, tips: 20 },
  { date: "2024-04-22", quizzes: 22, tips: 17 },
  { date: "2024-04-23", quizzes: 13, tips: 23 },
  { date: "2024-04-24", quizzes: 38, tips: 29 },
  { date: "2024-04-25", quizzes: 21, tips: 25 },
  { date: "2024-04-26", quizzes: 7, tips: 13 },
  { date: "2024-04-27", quizzes: 38, tips: 42 },
  { date: "2024-04-28", quizzes: 12, tips: 18 },
  { date: "2024-04-29", quizzes: 31, tips: 24 },
  { date: "2024-04-30", quizzes: 45, tips: 38 },
  { date: "2024-05-01", quizzes: 16, tips: 22 },
  { date: "2024-05-02", quizzes: 29, tips: 31 },
  { date: "2024-05-03", quizzes: 24, tips: 19 },
  { date: "2024-05-04", quizzes: 38, tips: 42 },
  { date: "2024-05-05", quizzes: 48, tips: 39 },
  { date: "2024-05-06", quizzes: 49, tips: 52 },
  { date: "2024-05-07", quizzes: 38, tips: 30 },
  { date: "2024-05-08", quizzes: 14, tips: 21 },
  { date: "2024-05-09", quizzes: 22, tips: 18 },
  { date: "2024-05-10", quizzes: 29, tips: 33 },
  { date: "2024-05-11", quizzes: 33, tips: 27 },
  { date: "2024-05-12", quizzes: 19, tips: 24 },
  { date: "2024-05-13", quizzes: 19, tips: 16 },
  { date: "2024-05-14", quizzes: 44, tips: 49 },
  { date: "2024-05-15", quizzes: 47, tips: 38 },
  { date: "2024-05-16", quizzes: 33, tips: 40 },
  { date: "2024-05-17", quizzes: 49, tips: 42 },
  { date: "2024-05-18", quizzes: 31, tips: 35 },
  { date: "2024-05-19", quizzes: 23, tips: 18 },
  { date: "2024-05-20", quizzes: 17, tips: 23 },
  { date: "2024-05-21", quizzes: 8, tips: 14 },
  { date: "2024-05-22", quizzes: 8, tips: 12 },
  { date: "2024-05-23", quizzes: 25, tips: 29 },
  { date: "2024-05-24", quizzes: 29, tips: 22 },
  { date: "2024-05-25", quizzes: 20, tips: 25 },
  { date: "2024-05-26", quizzes: 21, tips: 17 },
  { date: "2024-05-27", quizzes: 42, tips: 46 },
  { date: "2024-05-28", quizzes: 23, tips: 19 },
  { date: "2024-05-29", quizzes: 7, tips: 13 },
  { date: "2024-05-30", quizzes: 34, tips: 28 },
  { date: "2024-05-31", quizzes: 17, tips: 23 },
  { date: "2024-06-01", quizzes: 17, tips: 20 },
  { date: "2024-06-02", quizzes: 47, tips: 41 },
  { date: "2024-06-03", quizzes: 10, tips: 16 },
  { date: "2024-06-04", quizzes: 43, tips: 38 },
  { date: "2024-06-05", quizzes: 8, tips: 14 },
  { date: "2024-06-06", quizzes: 29, tips: 25 },
  { date: "2024-06-07", quizzes: 32, tips: 37 },
  { date: "2024-06-08", quizzes: 38, tips: 32 },
  { date: "2024-06-09", quizzes: 43, tips: 48 },
  { date: "2024-06-10", quizzes: 15, tips: 20 },
  { date: "2024-06-11", quizzes: 9, tips: 15 },
  { date: "2024-06-12", quizzes: 49, tips: 42 },
  { date: "2024-06-13", quizzes: 8, tips: 13 },
  { date: "2024-06-14", quizzes: 42, tips: 38 },
  { date: "2024-06-15", quizzes: 30, tips: 35 },
  { date: "2024-06-16", quizzes: 37, tips: 31 },
  { date: "2024-06-17", quizzes: 47, tips: 52 },
  { date: "2024-06-18", quizzes: 10, tips: 17 },
  { date: "2024-06-19", quizzes: 34, tips: 29 },
  { date: "2024-06-20", quizzes: 40, tips: 45 },
  { date: "2024-06-21", quizzes: 16, tips: 21 },
  { date: "2024-06-22", quizzes: 31, tips: 27 },
  { date: "2024-06-23", quizzes: 48, tips: 53 },
  { date: "2024-06-24", quizzes: 13, tips: 18 },
  { date: "2024-06-25", quizzes: 14, tips: 19 },
  { date: "2024-06-26", quizzes: 43, tips: 38 },
  { date: "2024-06-27", quizzes: 44, tips: 49 },
  { date: "2024-06-28", quizzes: 14, tips: 20 },
  { date: "2024-06-29", quizzes: 10, tips: 16 },
  { date: "2024-06-30", quizzes: 44, tips: 40 },
]

const chartConfig = {
  missions: {
    label: "Missions",
  },
  quizzes: {
    label: "Quiz",
    color: "hsl(var(--chart-1))",
  },
  tips: {
    label: "Astuces",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export function ChartAreaInteractive() {
  const isMobile = useIsMobile()
  const [timeRange, setTimeRange] = React.useState("30d")

  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("7d")
    }
  }, [isMobile])

  const filteredData = chartData.filter((item) => {
    const date = new Date(item.date)
    const referenceDate = new Date("2024-06-30")
    let daysToSubtract = 90
    if (timeRange === "30d") {
      daysToSubtract = 30
    } else if (timeRange === "7d") {
      daysToSubtract = 7
    }
    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - daysToSubtract)
    return date >= startDate
  })

  return (
    <Card className="@container/card">
      <CardHeader className="relative">
        <CardTitle>Activité de la Plateforme</CardTitle>
        <CardDescription>
          <span className="@[540px]/card:block hidden">
            Quiz et astuces ajoutés sur 3 mois
          </span>
          <span className="@[540px]/card:hidden">Derniers 3 mois</span>
        </CardDescription>
        <div className="absolute right-4 top-4">
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={setTimeRange}
            variant="outline"
            className="@[767px]/card:flex hidden"
          >
            <ToggleGroupItem value="90d" className="h-8 px-2.5">
              Last 3 months
            </ToggleGroupItem>
            <ToggleGroupItem value="30d" className="h-8 px-2.5">
              Last 30 days
            </ToggleGroupItem>
            <ToggleGroupItem value="7d" className="h-8 px-2.5">
              Last 7 days
            </ToggleGroupItem>
          </ToggleGroup>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="@[767px]/card:hidden flex w-40"
              aria-label="Select a value"
            >
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="90d" className="rounded-lg">
                Last 3 months
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                Last 30 days
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                Last 7 days
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillQuizzes" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-quizzes)"
                  stopOpacity={1.0}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-quizzes)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillTips" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-tips)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-tips)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="tips"
              type="natural"
              fill="url(#fillTips)"
              stroke="var(--color-tips)"
              stackId="a"
            />
            <Area
              dataKey="quizzes"
              type="natural"
              fill="url(#fillQuizzes)"
              stroke="var(--color-quizzes)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
