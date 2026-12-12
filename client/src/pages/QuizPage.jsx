import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, Brain, CheckCircle, Code, Database, Play, RotateCcw, Server, Sparkles, Trophy, XCircle, Network } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../lib/api";

const TOPICS = [
  { name: "HTML", icon: Code, desc: "Semantic markup, forms and accessibility" },
  { name: "CSS", icon: Sparkles, desc: "Selectors, responsive layouts and Flexbox" },
  { name: "JavaScript", icon: Code, desc: "Core language, arrays and async code" },
  { name: "React", icon: Brain, desc: "Components, props, Hooks and state" },
  { name: "Node.js", icon: Server, desc: "Node runtime, Express and APIs" },
  { name: "MongoDB", icon: Database, desc: "Documents, Mongoose and queries" },
  { name: "DSA", icon: Brain, desc: "Data structures, algorithms and complexity" },
  { name: "DBMS", icon: Database, desc: "SQL, keys, normalization and transactions" },
  { name: "OOP", icon: Code, desc: "Classes, objects and core OOP principles" },
  { name: "Operating Systems", icon: Server, desc: "Processes, memory and CPU scheduling" },
  { name: "Computer Networks", icon: Network, desc: "HTTP, TCP/IP, DNS and network basics" },
];

export default function QuizPage() {
  const [phase, setPhase] = useState("setup");
  const [category, setCategory] = useState("HTML");
  const [questionCount, setQuestionCount] = useState(5);
  const [assessmentId, setAssessmentId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try { const { data } = await api.get("/quiz"); setHistory(data); }
    catch (err) { setError(err.response?.data?.message || "Could not load assessment history."); }
  };
  useEffect(() => {
    let active = true;
    api.get("/quiz")
      .then(({ data }) => { if (active) setHistory(data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Could not load assessment history."); });
    return () => { active = false; };
  }, []);

  const start = async () => {
    setLoading(true); setError("");
    try {
      const { data } = await api.post("/quiz/generate", { category, questionCount });
      setAssessmentId(data.assessmentId); setQuestions(data.questions); setAnswers(Array(data.questions.length).fill(null)); setCurrent(0); setResult(null); setPhase("quiz");
    } catch (err) { setError(err.response?.data?.message || "Could not start the assessment."); }
    finally { setLoading(false); }
  };

  const submit = async () => {
    if (answers.some((answer) => answer === null)) { setError("Please answer every question before submitting."); return; }
    setLoading(true); setError("");
    try {
      const payload = answers.map((selectedOptionIndex, index) => ({ questionId: questions[index].id, selectedOptionIndex }));
      const { data } = await api.post("/quiz/submit", { assessmentId, answers: payload });
      setResult(data); setPhase("results"); await loadHistory();
    } catch (err) { setError(err.response?.data?.message || "Could not submit your assessment."); }
    finally { setLoading(false); }
  };

  const chartData = useMemo(() => [...history].slice(0, 8).reverse().map((item, index) => ({ name: `${item.category} ${index + 1}`, score: item.quizScore })), [history]);
  const question = questions[current];

  return <div className="page-container">
    <div className="page-header"><div><h1 className="page-title"><Brain className="text-primary-glow" size={30} /> Skill Assessment</h1><p className="page-subtitle">Choose a topic, answer the questions, and track your progress.</p></div></div>
    {error && <div className="alert alert-error" style={{ marginBottom: "1rem" }}><AlertCircle size={16} />{error}</div>}

    {phase === "setup" && <>
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 750, marginBottom: "0.4rem" }}>Choose a quiz category</h2>
        <p style={{ color: "var(--muted-fg)", fontSize: "0.88rem", marginBottom: "1rem" }}>Fresh questions are generated for each attempt and your answers and score are saved securely.</p>
        <div className="cards-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "0.9rem", marginBottom: "1.4rem" }}>
          {TOPICS.map(({ name, icon: Icon, desc }) => <button key={name} type="button" onClick={() => setCategory(name)} className="card hover-scale" style={{ textAlign: "left", cursor: "pointer", border: `2px solid ${category === name ? "var(--primary)" : "var(--card-border)"}`, background: category === name ? "var(--primary-light)" : "var(--card-bg)" }}><div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.55rem" }}><Icon size={20} color="var(--primary)" /><strong>{name}</strong></div><p style={{ fontSize: "0.82rem", color: "var(--muted-fg)" }}>{desc}</p></button>)}
        </div>
        <div style={{ marginBottom: "1.3rem" }}>
          <p style={{ fontWeight: 700, fontSize: ".9rem", marginBottom: ".55rem" }}>Choose question count</p>
          <div style={{ display: "flex", gap: ".65rem" }}>
            {[5, 10].map((count) => <button key={count} type="button" onClick={() => setQuestionCount(count)} className="btn btn-outline" aria-pressed={questionCount === count} style={{ borderColor: questionCount === count ? "var(--primary)" : undefined, background: questionCount === count ? "var(--primary-light)" : undefined }}>{count} Questions</button>)}
          </div>
        </div>
        <button className="btn btn-primary btn-lg glow-btn" onClick={start} disabled={loading}><Play size={17} />{loading ? "Loading Questions…" : `Start ${category} Assessment`}</button>
      </div>
      {chartData.length > 0 && <div className="card" style={{ marginBottom: "1.5rem" }}><h2 style={{ fontSize: "1.1rem", fontWeight: 750, marginBottom: "1rem" }}>Your Recent Scores</h2><ResponsiveContainer width="100%" height={230}><BarChart data={chartData}><XAxis dataKey="name" stroke="var(--muted-fg)" /><YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} stroke="var(--muted-fg)" /><Tooltip formatter={(value) => [`${value}%`, "Score"]} /><Bar dataKey="score" fill="#818cf8" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>}
      <div className="card"><h2 style={{ fontSize: "1.1rem", fontWeight: 750, marginBottom: "0.8rem" }}>Assessment History</h2>{history.length ? <div style={{ display: "grid", gap: "0.65rem" }}>{history.map((item) => <div key={item._id} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", borderBottom: "1px solid var(--card-border)", paddingBottom: "0.6rem" }}><span><strong>{item.category}</strong> · {item.correctCount}/{item.totalQuestions} correct</span><span>{item.quizScore}% · {new Date(item.createdAt).toLocaleDateString()}</span></div>)}</div> : <p style={{ color: "var(--muted-fg)", fontSize: "0.88rem" }}>Your completed assessments will appear here.</p>}</div>
    </>}

    {phase === "quiz" && question && <div className="card" style={{ maxWidth: 840, margin: "0 auto", padding: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, marginBottom: "0.55rem" }}><span style={{ color: "var(--primary)" }}>{category}</span><span style={{ color: "var(--muted-fg)" }}>Question {current + 1} of {questions.length}</span></div>
      <div style={{ width: "100%", height: 7, background: "var(--muted-bg)", borderRadius: 10, overflow: "hidden", marginBottom: "1.75rem" }}><div style={{ width: `${((current + 1) / questions.length) * 100}%`, height: "100%", background: "linear-gradient(90deg, #6366f1, #a855f7)" }} /></div>
      <h2 style={{ fontSize: "1.35rem", fontWeight: 800, lineHeight: 1.45, marginBottom: "1.4rem" }}>{question.question}</h2>
      <div style={{ display: "grid", gap: "0.7rem", marginBottom: "1.6rem" }}>{question.options.map((option, index) => <button key={index} type="button" onClick={() => setAnswers((currentAnswers) => currentAnswers.map((answer, i) => i === current ? index : answer))} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "0.95rem 1.1rem", borderRadius: "var(--radius-sm)", border: `2px solid ${answers[current] === index ? "var(--primary)" : "var(--card-border)"}`, background: answers[current] === index ? "var(--primary-light)" : "var(--card-bg)", color: "var(--foreground)", fontWeight: 600, textAlign: "left", cursor: "pointer" }}><span>{option}</span><span aria-hidden="true">{answers[current] === index ? "●" : "○"}</span></button>)}</div>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}><button className="btn btn-outline" disabled={current === 0} onClick={() => setCurrent(current - 1)}><ArrowLeft size={16} /> Previous</button>{current < questions.length - 1 ? <button className="btn btn-primary" disabled={answers[current] === null} onClick={() => setCurrent(current + 1)}>Next <ArrowRight size={16} /></button> : <button className="btn btn-primary glow-btn" disabled={loading || answers[current] === null} onClick={submit}>{loading ? "Scoring…" : "Submit Assessment"} <CheckCircle size={16} /></button>}</div>
    </div>}

    {phase === "results" && result && <div style={{ maxWidth: 840, margin: "0 auto" }}>
      <div className="card" style={{ textAlign: "center", padding: "2.5rem 2rem", marginBottom: "1.4rem" }}><div className="brand-icon-wrapper" style={{ margin: "0 auto 0.9rem", width: 58, height: 58 }}><Trophy size={26} /></div><h2 style={{ fontSize: "1.65rem", fontWeight: 800 }}>Assessment Complete</h2><div style={{ fontSize: "2.3rem", fontWeight: 850, color: "var(--primary)", margin: "0.4rem 0" }}>{result.quizScore}%</div><p style={{ fontWeight: 700 }}>{result.performanceLevel}</p><p style={{ color: "var(--muted-fg)", marginTop: "0.55rem" }}>{result.correctCount} correct · {result.incorrectCount} incorrect · {result.totalQuestions} questions</p><p style={{ marginTop: "0.85rem" }}>{result.improvementTip}</p><button className="btn btn-outline" style={{ marginTop: "1rem" }} onClick={() => { setPhase("setup"); setResult(null); }}><RotateCcw size={16} /> Back to Assessments</button></div>
      <h3 style={{ fontSize: "1.15rem", fontWeight: 800, marginBottom: "0.8rem" }}>Answer Review</h3><div style={{ display: "grid", gap: "0.8rem", marginBottom: "1.2rem" }}>{result.questions.map((item, index) => <div key={index} className="card" style={{ borderLeft: `4px solid ${item.isCorrect ? "#10b981" : "#f43f5e"}` }}><div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.5rem" }}>{item.isCorrect ? <CheckCircle size={17} color="#10b981" /> : <XCircle size={17} color="#f43f5e" />}<strong>{item.question}</strong></div><p style={{ color: "var(--muted-fg)", fontSize: "0.88rem" }}>Topic: {item.topic}</p><p style={{ color: "var(--muted-fg)", fontSize: "0.88rem" }}>Your answer: {item.userAnswer}</p>{!item.isCorrect && <p style={{ color: "var(--foreground)", fontSize: "0.88rem", marginTop: ".35rem" }}><strong>Correct answer:</strong> {item.correctAnswer}</p>}<p style={{ color: "var(--muted-fg)", fontSize: "0.88rem", marginTop: ".35rem" }}><strong>Explanation:</strong> {item.explanation}</p></div>)}</div>
      <button className="btn btn-primary" onClick={() => { setPhase("setup"); setResult(null); }}><ArrowLeft size={16} /> Assessment History</button>
    </div>}
  </div>;
}
