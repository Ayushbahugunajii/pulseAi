import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE_URL || "http://localhost:5000/api";
const JSON_HEADERS = { "Content-Type": "application/json" };

export const options = {
  stages: [
    { duration: "1m", target: 10 },
    { duration: "2m", target: 25 },
    { duration: "2m", target: 50 },
    { duration: "2m", target: 100 },
    { duration: "1m", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<800"],
    http_req_failed: ["rate<0.01"],
  },
};


export function setup() {
  const res = http.post(
    `${BASE}/auth/login`,
    JSON.stringify({ email: __ENV.TEST_EMAIL, password: __ENV.TEST_PASSWORD }),
    { headers: JSON_HEADERS },
  );
  check(res, { "login ok": (r) => r.status === 200 });
  const { token, user } = res.json();
  return { token, userId: user.id };
}

export default function (data) {
  const params = {
    headers: { ...JSON_HEADERS, Authorization: `Bearer ${data.token}` },
  };

  const boards = http.get(`${BASE}/boards/user/${data.userId}`, params);
  check(boards, { "boards 200": (r) => r.status === 200 });

  const list = boards.json();
  if (list.length > 0) {
    const full = http.get(`${BASE}/boards/${list[0].id}/full`, params);
    check(full, { "board full 200": (r) => r.status === 200 });

    const firstList = full.json().lists?.[0];
    if (firstList) {
      const created = http.post(
        `${BASE}/cards`,
        JSON.stringify({
          listId: firstList.id,
          title: "k6 test card",
          position: 0,
          createdBy: data.userId,
        }),
        params,
      );
      check(created, { "card created": (r) => r.status === 201 });
      if (created.status === 201) {
        http.del(`${BASE}/cards/${created.json().id}`, null, params);
      }
    }
  }
  sleep(1);
}
