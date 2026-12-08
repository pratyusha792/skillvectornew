
import { useEffect, useState } from 'react'
import SkillCharts from './components/SkillCharts'
import Login from './components/Login'
import Register from './components/Register'

import {
  getRoles,
  getRoleSkills,
  analyzeSkills,
  getLearningPlan
} from './services/api'

import './App.css'

function App() {
  // Authentication states
  const [authView, setAuthView] = useState('register')

  const [auth, setAuth] = useState(() => {
    try {
      const saved = localStorage.getItem('skillvector_auth')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  // Dashboard states
  const [roles, setRoles] = useState([])
  const [selectedRole, setSelectedRole] = useState(null)
  const [skills, setSkills] = useState([])
  const [knownSkills, setKnownSkills] = useState([])
  const [analysis, setAnalysis] = useState(null)

  // Sidebar navigation
  const [activeSection, setActiveSection] = useState('dashboard')

  // What-if simulator states
  const [whatIfSkills, setWhatIfSkills] = useState([])
  const [simulation, setSimulation] = useState(null)
  const [simulating, setSimulating] = useState(false)

  // Learning roadmap states
  const [roadmap, setRoadmap] = useState(null)
  const [roadmapLoading, setRoadmapLoading] = useState(false)

  // Loading and error states
  const [loading, setLoading] = useState(true)
  const [skillLoading, setSkillLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  // Handle successful login
  function handleLoginSuccess(data) {
    const authData = {
      token: data.access_token,
      user: data.user
    }

    localStorage.setItem(
      'skillvector_auth',
      JSON.stringify(authData)
    )

    setAuth(authData)
    setError('')
  }

  // Handle successful registration
  function handleRegisterSuccess() {
    setAuthView('login')
  }

  // Logout
  function handleLogout() {
    localStorage.removeItem('skillvector_auth')

    setAuth(null)
    setAuthView('login')

    setSelectedRole(null)
    setSkills([])
    setKnownSkills([])
    setAnalysis(null)
    setWhatIfSkills([])
    setSimulation(null)
    setRoadmap(null)
    setActiveSection('dashboard')
    setError('')
  }

  // Load available roles
  useEffect(() => {
    async function fetchRoles() {
      try {
        const data = await getRoles()
        setRoles(Array.isArray(data.roles) ? data.roles : [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchRoles()
  }, [])

  // Sidebar navigation
  function navigateTo(section, elementId) {
    setActiveSection(section)

    const element = document.getElementById(elementId)

    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }
  }

  // Select a job role
  async function handleRoleSelect(role) {
    setSelectedRole(role)

    setKnownSkills([])
    setAnalysis(null)
    setSkills([])
    setWhatIfSkills([])
    setSimulation(null)
    setRoadmap(null)
    setError('')

    setSkillLoading(true)

    try {
      const data = await getRoleSkills(role)

      const skillList = Array.isArray(data.skills)
        ? data.skills
        : Object.entries(data.skills || {}).map(
            ([skill, details]) => ({
              skill,
              ...details
            })
          )

      setSkills(skillList)

    } catch (err) {
      setError(err.message)
    } finally {
      setSkillLoading(false)
    }
  }

  // Add or remove a known skill
  function handleSkillChange(skill) {
    setKnownSkills(previous => {
      if (previous.includes(skill)) {
        return previous.filter(item => item !== skill)
      }

      return [...previous, skill]
    })

    setAnalysis(null)
    setWhatIfSkills([])
    setSimulation(null)
    setRoadmap(null)
  }

  // Analyze student readiness
  async function handleAnalyze() {
    if (!selectedRole) return

    setAnalyzing(true)
    setError('')
    setAnalysis(null)
    setWhatIfSkills([])
    setSimulation(null)
    setRoadmap(null)

    try {
      const result = await analyzeSkills(
        selectedRole,
        knownSkills,
        []
      )

      setAnalysis(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setAnalyzing(false)
    }
  }

  // Select additional skills for simulation
  function handleWhatIfChange(skill) {
    setWhatIfSkills(previous =>
      previous.includes(skill)
        ? previous.filter(item => item !== skill)
        : [...previous, skill]
    )

    setSimulation(null)
  }

  // Calculate projected readiness
  async function handleSimulation() {
    if (!selectedRole || whatIfSkills.length === 0) return

    setSimulating(true)
    setError('')
    setSimulation(null)

    try {
      const result = await analyzeSkills(
        selectedRole,
        knownSkills,
        whatIfSkills
      )

      setSimulation(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setSimulating(false)
    }
  }

  // Reset simulator
  function resetSimulation() {
    setWhatIfSkills([])
    setSimulation(null)
  }

  // Generate learning roadmap
  async function handleGenerateRoadmap() {
    if (!selectedRole) return

    setRoadmapLoading(true)
    setError('')
    setRoadmap(null)

    try {
      const result = await getLearningPlan(
        selectedRole,
        knownSkills
      )

      setRoadmap(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setRoadmapLoading(false)
    }
  }

  // Authentication pages
  if (!auth) {
    return authView === 'register' ? (
      <Register
        onSwitch={() => setAuthView('login')}
        onRegisterSuccess={handleRegisterSuccess}
      />
    ) : (
      <Login
        onSwitch={() => setAuthView('register')}
        onLoginSuccess={handleLoginSuccess}
      />
    )
  }

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <h2>
          Skill<span>Vector</span>
        </h2>

        <nav>

          <a
            href="#dashboard"
            className={activeSection === 'dashboard' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              navigateTo('dashboard', 'dashboard')
            }}
          >
            ▦ Dashboard
          </a>

          <a
            href="#roles-section"
            className={activeSection === 'roles' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              navigateTo('roles', 'roles-section')
            }}
          >
            ◈ Explore Roles
          </a>

          <a
            href="#skills-section"
            className={activeSection === 'skills' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              navigateTo('skills', 'skills-section')
            }}
          >
            ▤ Skill Analysis
          </a>

          <a
            href="#roadmap-section"
            className={activeSection === 'roadmap' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              navigateTo('roadmap', 'roadmap-section')
            }}
          >
            ▧ Learning Plan
          </a>

        </nav>

        <div className="sidebar-bottom">
          <p>YOUR CAREER COMPASS</p>
          <h3>Build skills.</h3>
          <h3>Build your future.</h3>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* HEADER */}
        <header id="dashboard">

          <div>
            <p className="eyebrow">
              CAREER INTELLIGENCE PLATFORM
            </p>

            <h1>Dashboard</h1>

            <p className="subtitle">
              Understand your skills. Discover your next opportunity.
            </p>
          </div>

          <div className="header-actions">

            <div className="user-info">
              <div className="profile">
                {auth.user?.name?.charAt(0).toUpperCase() || 'S'}
              </div>

              <span>{auth.user?.name}</span>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout ↗
            </button>

          </div>

        </header>

        {/* WELCOME SECTION */}
        <section className="welcome-card">

          <div>
            <p className="eyebrow">
              YOUR CAREER JOURNEY STARTS HERE
            </p>

            <h2>Turn your skills into opportunities.</h2>

            <p>
              Analyze your readiness, identify skill gaps
              and discover what to learn next.
            </p>
          </div>

          <div className="welcome-icon">✦</div>

        </section>

        {/* ROLE SELECTION */}
        <section className="section" id="roles-section">

          <div className="section-heading">
            <h2>Choose your target role</h2>

            <p>
              Select a career role to begin your analysis.
            </p>
          </div>

          {loading && <p>Loading job roles...</p>}

          {!loading && roles.length === 0 && !error && (
            <p>No job roles available.</p>
          )}

          <div className="role-grid">

            {roles.map((role, index) => (

              <div
                className={`role-card ${
                  selectedRole === role ? 'selected' : ''
                }`}
                key={role}
                onClick={() => handleRoleSelect(role)}
              >

                <div className="role-icon">
                  {['◫', '⌘', '⚙', '◈', '✧'][index % 5]}
                </div>

                <h3>{role}</h3>

                <p>Explore skills and career demand</p>

                <span className="arrow">↗</span>

              </div>

            ))}

          </div>

        </section>

        {/* SKILL CHECKLIST */}
        {selectedRole && (

          <section
            className="section skills-section"
            id="skills-section"
          >

            <div className="section-heading">

              <p className="eyebrow">
                YOUR SKILL PROFILE
              </p>

              <h2>Skills for {selectedRole}</h2>

              <p>
                Select all the skills you currently know.
              </p>

            </div>

            {skillLoading && <p>Loading skills...</p>}

            {!skillLoading && (

              <>

                <div className="selected-count">
                  {knownSkills.length} skills selected
                </div>

                <div className="checklist-grid">

                  {skills.map(item => (

                    <label
                      className={`skill-option ${
                        knownSkills.includes(item.skill)
                          ? 'skill-checked'
                          : ''
                      }`}
                      key={item.skill}
                    >

                      <input
                        type="checkbox"
                        checked={knownSkills.includes(item.skill)}
                        onChange={() =>
                          handleSkillChange(item.skill)
                        }
                      />

                      <div className="skill-option-info">

                        <span>{item.skill}</span>

                        <small>
                          {item.demand_percent}% demand
                        </small>

                      </div>

                    </label>

                  ))}

                </div>

                <button
                  className="analyze-button"
                  onClick={handleAnalyze}
                  disabled={analyzing || skills.length === 0}
                >
                  {analyzing
                    ? 'Analyzing your skills...'
                    : 'Analyze My Readiness →'}
                </button>

              </>

            )}

          </section>

        )}

        {/* SKILL DEMAND CHART */}
        {selectedRole && !skillLoading && skills.length > 0 && (
          <SkillCharts skills={skills} />
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <p className="error-message">{error}</p>
        )}

        {/* READINESS RESULTS */}
        {analysis && (

          <section className="section results-section">

            <p className="eyebrow">
              YOUR ANALYSIS RESULTS
            </p>

            <h2>Career Readiness</h2>

            <div className="readiness-card">

              <div>
                <p>Current readiness</p>

                <h3>{analysis.readiness}%</h3>

                <span>
                  Based on {analysis.posting_count} demo postings
                </span>
              </div>

              <div className="readiness-circle">
                <span>
                  {Math.round(analysis.readiness)}%
                </span>
              </div>

            </div>

            {/* TOP RECOMMENDATION */}
            {analysis.top_pick && (

              <div className="recommendation-card">

                <p className="eyebrow">
                  YOUR NEXT PRIORITY
                </p>

                <h3>✦ Learn This First</h3>

                <h2>{analysis.top_pick.skill}</h2>

                <p>
                  This skill has a readiness lift of{' '}
                  {analysis.top_pick.lift} percentage points
                  in this dataset.
                </p>

              </div>

            )}

            {/* RANKED SKILL GAPS */}
            <div className="section-heading">

              <h2>Your Skill Gaps</h2>

              <p>
                Missing skills ranked by potential readiness improvement.
              </p>

            </div>

            {analysis.ranked_gaps.length === 0 && (
              <p>
                You have covered all identified skills for this role!
              </p>
            )}

            {analysis.ranked_gaps.map((item, index) => (

              <div className="gap-row" key={item.skill}>

                <div className="gap-info">

                  <span>
                    {index + 1}. {item.skill}
                  </span>

                  <strong>
                    +{item.lift} points
                  </strong>

                </div>

                <div className="skill-track">

                  <div
                    className="skill-fill"
                    style={{
                      width: `${Math.min(item.demand_percent, 100)}%`
                    }}
                  />

                </div>

                <small>
                  Demand: {item.demand_percent}%
                </small>

              </div>

            ))}

          </section>

        )}

        {/* LEARNING ROADMAP */}
        {analysis && (

          <section
            className="section roadmap-section"
            id="roadmap-section"
          >

            <div className="roadmap-header">

              <div>
                <p className="eyebrow">
                  YOUR PERSONAL LEARNING JOURNEY
                </p>

                <h2>30-Day Learning Roadmap</h2>

                <p className="roadmap-description">
                  A structured learning path designed to help
                  you close your skill gaps and become career-ready.
                </p>
              </div>

              <div className="roadmap-header-icon">
                ✦
              </div>

            </div>

            {!roadmap && (

              <div className="roadmap-start-card">

                <div className="roadmap-start-icon">
                  ✧
                </div>

                <h3>Your next chapter starts here.</h3>

                <p>
                  Discover what to learn, practise and build
                  with a personalised weekly learning plan.
                </p>

                <button
                  className="roadmap-button"
                  onClick={handleGenerateRoadmap}
                  disabled={roadmapLoading}
                >
                  {roadmapLoading
                    ? 'Creating your roadmap...'
                    : 'Generate My Roadmap →'}
                </button>

              </div>

            )}

            {roadmap && (

              <div className="roadmap-content">

                <div className="roadmap-summary">

                  <div className="roadmap-summary-item">
                    <span className="summary-icon">◷</span>
                    <div>
                      <small>Learning duration</small>
                      <strong>
                        {roadmap.duration || '30 days'}
                      </strong>
                    </div>
                  </div>

                  <div className="roadmap-summary-item">
                    <span className="summary-icon">▤</span>
                    <div>
                      <small>Learning stages</small>
                      <strong>
                        {roadmap.weeks.length} Weeks
                      </strong>
                    </div>
                  </div>

                  <div className="roadmap-summary-item">
                    <span className="summary-icon">✦</span>
                    <div>
                      <small>Target role</small>
                      <strong>{selectedRole}</strong>
                    </div>
                  </div>

                </div>

                <div className="roadmap-success-message">
                  <span>✓</span>
                  {roadmap.message}
                </div>

                <div className="roadmap-week-grid">

                  {roadmap.weeks.map((week, index) => (

                    <div
                      className="roadmap-week-card"
                      key={week.week}
                    >

                      <div className="roadmap-card-top">

                        <span className="roadmap-week-badge">
                          WEEK {week.week}
                        </span>

                        <span className="roadmap-week-symbol">
                          {['01', '02', '03', '04'][index % 4]}
                        </span>

                      </div>

                      <div className="roadmap-card-title">

                        <p>YOUR LEARNING FOCUS</p>

                        <h3>
                          {week.focus || week.title}
                        </h3>

                      </div>

                      <div className="roadmap-task-heading">
                        <span>Learning activities</span>
                        <span>{week.tasks.length} tasks</span>
                      </div>

                      <div className="roadmap-task-list">

                        {week.tasks.map((task, taskIndex) => (

                          <div
                            className="roadmap-task"
                            key={taskIndex}
                          >

                            <span className="roadmap-task-check">
                              ✓
                            </span>

                            <p>{task}</p>

                          </div>

                        ))}

                      </div>

                      <div className="roadmap-card-footer">
                        <span>SKILLVECTOR LEARNING PATH</span>
                        <span>✦</span>
                      </div>

                    </div>

                  ))}

                </div>

                {roadmap.weeks.length === 0 && (

                  <div className="roadmap-complete-card">
                    <span>✦</span>

                    <h3>You're on the right track!</h3>

                    <p>
                      No additional skills need to be prioritised
                      based on your current skill selections.
                    </p>
                  </div>

                )}

                <div className="roadmap-bottom">

                  <div>
                    <h3>Keep moving forward.</h3>

                    <p>
                      Consistent learning turns small steps
                      into meaningful progress.
                    </p>
                  </div>

                  <button
                    className="roadmap-reset-button"
                    onClick={handleGenerateRoadmap}
                    disabled={roadmapLoading}
                  >
                    {roadmapLoading
                      ? 'Regenerating...'
                      : '↻ Regenerate Roadmap'}
                  </button>

                </div>

              </div>

            )}

          </section>

        )}

        {/* WHAT-IF SIMULATOR */}
        {analysis && (

          <section className="section simulator-section">

            <p className="eyebrow">
              PLAN YOUR NEXT MOVE
            </p>

            <h2>What-if Simulator</h2>

            <p className="simulator-description">
              Explore how learning additional skills
              could improve your career readiness.
            </p>

            <h3 className="simulator-subtitle">
              Select skills you plan to learn
            </h3>

            <div className="checklist-grid">

              {skills
                .filter(item => !knownSkills.includes(item.skill))
                .map(item => (

                  <label
                    className={`skill-option ${
                      whatIfSkills.includes(item.skill)
                        ? 'skill-checked'
                        : ''
                    }`}
                    key={item.skill}
                  >

                    <input
                      type="checkbox"
                      checked={whatIfSkills.includes(item.skill)}
                      onChange={() =>
                        handleWhatIfChange(item.skill)
                      }
                    />

                    <div className="skill-option-info">

                      <span>{item.skill}</span>

                      <small>
                        {item.demand_percent}% demand
                      </small>

                    </div>

                  </label>

                ))}

            </div>

            <button
              className="analyze-button"
              onClick={handleSimulation}
              disabled={
                simulating || whatIfSkills.length === 0
              }
            >
              {simulating
                ? 'Calculating...'
                : 'Calculate Projected Readiness →'}
            </button>

            <button
              className="reset-button"
              onClick={resetSimulation}
            >
              Reset simulation
            </button>

            {/* SIMULATION RESULTS */}
            {simulation && (

              <div className="simulation-result">

                <p className="eyebrow">
                  YOUR PROJECTED PROGRESS
                </p>

                <div className="simulation-comparison">

                  <div className="comparison-card">

                    <span>Current readiness</span>

                    <h3>{simulation.readiness}%</h3>

                  </div>

                  <div className="comparison-arrow">
                    →
                  </div>

                  <div className="comparison-card projected">

                    <span>Projected readiness</span>

                    <h3>
                      {simulation.readiness_after}%
                    </h3>

                  </div>

                </div>

                <div className="improvement">

                  <span>Potential improvement</span>

                  <strong>
                    +{(
                      simulation.readiness_after -
                      simulation.readiness
                    ).toFixed(2)} percentage points
                  </strong>

                </div>

                <p className="simulator-note">
                  This is a hypothetical projection based on
                  your selected skills and demo job-posting data.
                </p>

              </div>

            )}

          </section>

        )}

        {/* FOOTER */}
        <footer>
          SkillVector © 2026 · Make informed career decisions.
        </footer>

      </main>

    </div>
  )
}

export default App
