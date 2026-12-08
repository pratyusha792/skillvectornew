
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts'

function SkillCharts({ skills }) {
  if (!skills || skills.length === 0) {
    return <p>No skill data available.</p>
  }

  const chartData = skills.map(item => ({
    skill: item.skill,
    demand: item.demand_percent
  }))

  return (
    <section className="charts-section">

      <div className="section-heading">
        <p className="eyebrow">MARKET INSIGHTS</p>
        <h2>Skill Demand Analysis</h2>
        <p>
          Explore how frequently employers demand
          different skills for your selected role.
        </p>
      </div>

      <div className="chart-card">

        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={chartData}
            margin={{
              top: 15,
              right: 15,
              left: 0,
              bottom: 45
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#403a47"
              vertical={false}
            />

            <XAxis
              dataKey="skill"
              stroke="#aaa5b2"
              angle={-25}
              textAnchor="end"
              interval={0}
              tick={{ fontSize: 11 }}
            />

            <YAxis
              stroke="#aaa5b2"
              domain={[0, 100]}
              tick={{ fontSize: 12 }}
              unit="%"
            />

            <Tooltip
              contentStyle={{
                backgroundColor: '#25232a',
                border: '1px solid #514955',
                borderRadius: '8px',
                color: '#ffffff'
              }}
              formatter={(value) => [`${value}%`, 'Demand']}
            />

            <Bar
              dataKey="demand"
              fill="#e8c170"
              radius={[6, 6, 0, 0]}
              barSize={38}
            />

          </BarChart>
        </ResponsiveContainer>

      </div>

    </section>
  )
}

export default SkillCharts
