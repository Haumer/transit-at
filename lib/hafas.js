const URL = "https://fahrplan.oebb.at/bin/mgate.exe";

export class HafasError extends Error {
  constructor(msg) { super(msg); this.name = "HafasError"; }
}

export class Hafas {
  async call(method, params) {
    const res = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        id: "transit-at",
        ver: "1.67",
        lang: "deu",
        auth: { type: "AID", aid: "OWDL4fE4ixNiPBBm" },
        client: { id: "OEBB", type: "WEB", name: "oebb", l: "vs_oebb" },
        svcReqL: [{ meth: method, req: params }],
      }),
    });

    if (!res.ok) throw new HafasError(`HTTP ${res.status}`);

    const data = await res.json();
    const result = data?.svcResL?.[0]?.res;
    if (!result) throw new HafasError(data?.svcResL?.[0]?.err || "empty response");

    return result;
  }
}
