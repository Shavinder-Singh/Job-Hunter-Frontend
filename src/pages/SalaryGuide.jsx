import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const ROLES = [
  ['Software Developer', 'Technology', '3–6', '6–12', '12–25'],
  ['Data Analyst', 'Technology', '3–5', '6–10', '10–18'],
  ['UI/UX Designer', 'Design', '2.5–5', '6–12', '12–24'],
  ['Digital Marketer', 'Marketing', '2.5–4', '4–8', '8–18'],
  ['Sales Executive', 'Sales', '2.5–4', '4–8', '8–16'],
  ['Accountant', 'Finance', '2.5–4', '4–7', '7–12'],
  ['Customer Support', 'Support', '2–3.5', '3.5–6', '6–10'],
  ['Teacher / Trainer', 'Education', '2–4', '4–7', '7–12'],
  ['Staff Nurse', 'Healthcare', '2.4–4', '4–6', '6–9'],
];

// Rough FY 2025-26 new tax regime estimate (salaried). For guidance only.
function estimate(ctc) {
  const annual = ctc * 100000;
  const basic = annual * 0.4;
  const pf = Math.min(basic * 0.12, 21600); // employee PF capped at ₹1,800/month
  const profTax = 2400;
  const taxable = Math.max(0, annual - 75000);
  const slabs = [[400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15], [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3]];
  let tax = 0, prev = 0;
  for (const [cap, r] of slabs) { if (taxable > prev) tax += (Math.min(taxable, cap) - prev) * r; prev = cap; }
  if (taxable <= 1200000) tax = 0; // 87A rebate
  tax *= 1.04; // cess
  const net = annual - pf - profTax - tax;
  return { pf, tax, net, monthly: net / 12 };
}

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

export default function SalaryGuide() {
  const [ctc, setCtc] = useState(8);
  const r = useMemo(() => estimate(Number(ctc) || 0), [ctc]);

  return (
    <div className="page">
      <section className="hero"><h1>Salary guide</h1><p className="muted">Typical yearly pay in India, in ₹ lakh per annum (LPA), and a quick take-home calculator.</p></section>

      <div className="card table-wrap">
        <table>
          <thead><tr><th>Role</th><th>Fresher (0–2 yrs)</th><th>Mid (3–5 yrs)</th><th>Senior (6+ yrs)</th><th></th></tr></thead>
          <tbody>
            {ROLES.map(([role, cat, a, b, c]) => (
              <tr key={role}><td><b>{role}</b></td><td>₹{a} LPA</td><td>₹{b} LPA</td><td>₹{c} LPA</td><td><Link to={`/jobs?category=${cat}`}>View jobs</Link></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">Ranges are indicative and vary by city, company size and skills.</p>

      <section className="section">
        <h2>Take-home salary calculator</h2>
        <div className="card calc">
          <div>
            <label>Yearly package (CTC) in ₹ LPA
              <input type="number" min="1" max="100" step="0.5" value={ctc} onChange={(e) => setCtc(e.target.value)} />
            </label>
            <input type="range" min="1" max="50" step="0.5" value={ctc || 1} onChange={(e) => setCtc(e.target.value)} aria-label="CTC slider" />
          </div>
          <div className="calc-out">
            <div><span className="muted">Estimated monthly take-home</span><strong className="big-salary">{inr(r.monthly)}</strong></div>
            <div className="calc-rows">
              <p><span>Yearly package</span><b>{inr(ctc * 100000)}</b></p>
              <p><span>Employee PF (yearly)</span><b>− {inr(r.pf)}</b></p>
              <p><span>Income tax incl. cess (yearly)</span><b>− {inr(r.tax)}</b></p>
              <p><span>Yearly take-home</span><b>{inr(r.net)}</b></p>
            </div>
          </div>
        </div>
        <p className="muted small">Rough estimate using the new tax regime, 40% basic pay and a ₹75,000 standard deduction. Your actual salary slip may differ. Check with your employer or a CA.</p>
      </section>
    </div>
  );
}
