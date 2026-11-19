
const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://healthlens-ai-1-59zd.onrender.com";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function analyzeClaim(claim) {
  return request("/api/analyze", {
    method: "POST",
    body: JSON.stringify({ claim }),
  });
}

export async function getMyths() {
  return request("/api/myths");
}

export async function getDashboard() {
  return request("/api/dashboard");
}

export async function getDailyQuiz() {
  return request("/api/quiz/daily");
}

export async function answerQuiz(optionId) {
  return request(`/api/quiz/answer/${optionId}`, {
    method: "POST",
  });
}
