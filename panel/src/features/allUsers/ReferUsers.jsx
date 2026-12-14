// ReferUsers.jsx
import React, { useEffect, useRef, useState, useCallback } from "react";
import { useDispatch } from "react-redux";
import { referUsersListApi } from "./allUserAPI";

const DEFAULT_LIMIT = 10;
const DEBOUNCE_MS = 400;
const MOBILE_BREAKPOINT = 720;

const ReferUsers = ({permissions}) => {
  const dispatch = useDispatch();

  // data + pagination
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(DEFAULT_LIMIT);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // search inputs
  const [mainPhone, setMainPhone] = useState("");
  const [refPhone, setRefPhone] = useState("");
  const [refCode, setRefCode] = useState("");
const refCodeTimer = useRef(null);
  const mainTimer = useRef(null);
  const refTimer = useRef(null);

  // expanded rows
  const [expandedIds, setExpandedIds] = useState(new Set());
  const rowRefs = useRef({});

  // for race-condition protection
  const requestIdRef = useRef(0);
  const latestHandledRequestRef = useRef(0);

  // responsive
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" ? window.innerWidth < MOBILE_BREAKPOINT : false);
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const callUsers = useCallback(
  async ({ page: reqPage = 1, mainPhone: mp = "", refPhone: rp = "", refCode: rc = "" } = {}) => {
      // create unique request id
      const rid = ++requestIdRef.current;
      requestIdRef.current = rid;
      setLoading(true);

      try {
        const res = await dispatch(
          referUsersListApi({
            page: reqPage,
            limit,
            mainPhone: mp || "",
            refPhone: rp || "",
            refCode: rc || ""
          })
        );

        // Only apply response if this is the latest request
        if (rid < latestHandledRequestRef.current) {
          // older request, ignore
          return;
        }
        latestHandledRequestRef.current = rid;

        const payload = res?.payload ?? res;
        if (payload?.status) {
          const d = payload?.data ?? {};
          setUsers(Array.isArray(d.data) ? d.data : []);
          setTotal(d.total ?? 0);
          // NOTE: do NOT set page from server — client controls the page
          setTotalPages(d.totalPages ?? 1);
          // keep current 'page' state intact (we drove it)
        } else {
          setUsers([]);
          setTotal(0);
          setTotalPages(1);
        }
      } catch (err) {
        console.error("referUsersListApi error:", err);
        setUsers([]);
        setTotal(0);
        setTotalPages(1);
      } finally {
        // only clear loading if this is the latest request
        if (rid >= latestHandledRequestRef.current) {
          setLoading(false);
        }
      }
    },
    [dispatch, limit]
  );

  // initial load and run when page/mainPhone/refPhone change
  useEffect(() => {
  callUsers({
    page,
    mainPhone: mainPhone.trim(),
    refPhone: refPhone.trim(),
    refCode: refCode.trim() // ✅ NEW
  });
}, [callUsers, page, mainPhone, refPhone, refCode]);

  // cleanup debounce timers on unmount
  useEffect(() => {
    return () => {
      if (mainTimer.current) clearTimeout(mainTimer.current);
      if (refTimer.current) clearTimeout(refTimer.current);
    };
  }, []);

  // debounce handlers
  const onMainPhoneChange = (val) => {
    setMainPhone(val);
    if (mainTimer.current) clearTimeout(mainTimer.current);
    mainTimer.current = setTimeout(() => {
      setPage(1);
      // callUsers triggered by useEffect
    }, DEBOUNCE_MS);
  };

  const onRefPhoneChange = (val) => {
    setRefPhone(val);
    if (refTimer.current) clearTimeout(refTimer.current);
    refTimer.current = setTimeout(() => {
      setPage(1);
    }, DEBOUNCE_MS);
  };

  const onRefCodeChange = (val) => {
  setRefCode(val);
  if (refCodeTimer.current) clearTimeout(refCodeTimer.current);
  refCodeTimer.current = setTimeout(() => {
    setPage(1);
  }, DEBOUNCE_MS);
};

  // toggle expand/collapse for a user
  const toggleExpand = (userKey) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      const isExpanded = next.has(userKey);
      if (isExpanded) {
        next.delete(userKey);
        // after DOM update, keep the row visible
        requestAnimationFrame(() => {
          const el = rowRefs.current[userKey];
          if (el && el.scrollIntoView) {
            el.scrollIntoView({ behavior: "auto", block: "nearest" });
          }
        });
      } else {
        next.add(userKey);
      }
      return next;
    });
  };

  const userKey = (u, idx) => u._id ?? `${u.Phone}-${idx}`;

  // pagination
  const gotoPrev = () => {
    setPage((p) => Math.max(1, p - 1));
  };
  const gotoNext = () => {
    setPage((p) => Math.min(totalPages, p + 1));
  };

  // small helpers for responsive grid style
  const headerGridStyle = isMobile
    ? { display: "block", padding: "8px 12px", fontWeight: 600, borderBottom: "1px solid #ddd" }
    : { display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 8, padding: "8px 12px", fontWeight: 600, borderBottom: "1px solid #ddd" };

  const rowGridStyle = (isExpanded) =>
    isMobile
      ? {
          display: "block",
          gap: 8,
          padding: "12px",
          borderBottom: "1px solid #f0f0f0",
          background: isExpanded ? "#fafafa" : "white"
        }
      : {
          display: "grid",
          gridTemplateColumns: "2fr 1fr 1fr 1fr",
          gap: 8,
          padding: "12px",
          borderBottom: "1px solid #f0f0f0",
          background: isExpanded ? "#fafafa" : "white",
          alignItems: "center"
        };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ padding: 12, borderBottom: "1px solid #eee", background: "#fff" }}>
        <h2 style={{ margin: 0 }}>Users with Referrals</h2>

        {/* Search boxes */}
        <div style={{ display: "flex", gap: 12, marginTop: 12, flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 260px", minWidth: 200 }}>
            <label style={{ display: "block", fontSize: 12 }}>Search main Phone</label>
            <input
              type="text"
              placeholder="search main phone..."
              value={mainPhone}
              onChange={(e) => onMainPhoneChange(e.target.value)}
              style={{ width: "100%", padding: 8 }}
            />
          </div>

          <div style={{ flex: "1 1 260px", minWidth: 200 }}>
  <label style={{ display: "block", fontSize: 12 }}>Search Referral Code</label>
  <input
    type="text"
    placeholder="search referral code..."
    value={refCode}
    onChange={(e) => onRefCodeChange(e.target.value)}
    style={{ width: "100%", padding: 8 }}
  />
</div>

          <div style={{ flex: "1 1 260px", minWidth: 200 }}>
            <label style={{ display: "block", fontSize: 12 }}>Search referred Phone</label>
            <input
              type="text"
              placeholder="search referred phone..."
              value={refPhone}
              onChange={(e) => onRefPhoneChange(e.target.value)}
              style={{ width: "100%", padding: 8 }}
            />
          </div>

          <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
            <button
              onClick={() => {
                setMainPhone("");
                setRefPhone("");
                setPage(1);
                setRefCode("");
              }}
              style={{ padding: "8px 12px" }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Content - scrollable */}
      <div style={{ flex: 1, overflow: "auto", background: "#fafafa" }}>
        {/* Table header */}
        <div style={{ background: "#fff" }}>
          <div style={headerGridStyle}>
            <div>Name / Phone</div>
            {!isMobile && <div>Created</div>}
            {!isMobile && <div>Updated</div>}
            <div>Referrals</div>
          </div>
        </div>

        {/* List */}
        <div>
          {loading ? (
            <div style={{ padding: 16, background: "#fff" }}>Loading...</div>
          ) : users.length === 0 ? (
            <div style={{ padding: 16, background: "#fff" }}>No results</div>
          ) : (
            users.map((u, idx) => {
              const key = userKey(u, idx);
              const isExpanded = expandedIds.has(key);
               const maskPhoneNumber = (phone) => {
                                                phone = String(phone);
                                                if (!phone || phone.length < 2) {
                                                    return phone;
                                                }
                                                const replaced = phone.slice(0, 2) + phone.slice(2).replace(/.(?=.{3})/g, '*');
                                                return replaced;
                                            };

              return (
                <div key={key}>
                  <div
                    ref={(el) => (rowRefs.current[key] = el)}
                    onClick={() => toggleExpand(key)}
                    style={rowGridStyle(isExpanded)}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{u.Name ?? "—"}</div>
                      {
                        permissions?.userMobile ? <div style={{ fontSize: 13, color: "#444" }}>{u.Phone ?? "—"}</div> : 
                        <div style={{ fontSize: 13, color: "#444" }}>{maskPhoneNumber(u?.Phone)}</div>
                      }

                      {/* mobile: show created / updated inline */}
                      {isMobile && (
                        <div style={{ marginTop: 8, fontSize: 12, color: "#666" }}>
                          <div>Created: {u.createdAt ? new Date(u.createdAt).toLocaleString() : "—"}</div>
                          <div>Updated: {u.updatedAt ? new Date(u.updatedAt).toLocaleString() : "—"}</div>
                        </div>
                      )}
                    </div>

                    {!isMobile && <div style={{ fontSize: 13 }}>{u.createdAt ? new Date(u.createdAt).toLocaleString() : "—"}</div>}
                    {!isMobile && <div style={{ fontSize: 13 }}>{u.updatedAt ? new Date(u.updatedAt).toLocaleString() : "—"}</div>}

                    <div style={{ fontSize: 13, textAlign: "right" }}>
                      {Array.isArray(u.referral_user) ? u.referral_user.length : 0}
                    </div>
                  </div>

                  {/* Expand area */}
                  {isExpanded && (
                    <div style={{ padding: "8px 24px 16px 24px", background: "#fff" }}>
                      <div style={{ marginBottom: 8, fontWeight: 600 }}>Referred Users</div>

                      {Array.isArray(u.referral_user) && u.referral_user.length > 0 ? (
                        <div style={{ display: "grid", gap: 12 }}>
                          {u.referral_user.map((r, ridx) => (
                            <div
                              key={`${r.Phone}-${r._id ?? ridx}`}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                padding: 8,
                                border: "1px solid #eee",
                                borderRadius: 6,
                                background: "#fafafa"
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: 600 }}>{r.Name ?? "—"}</div>
                                {
                        permissions?.userMobile ? <div style={{ fontSize: 13 }}>{r.Phone ?? "—"}</div> : 
                        <div style={{ fontSize: 13 }}>{maskPhoneNumber(r?.Phone)}</div>
                      }
                              </div>
                              <div style={{ textAlign: "right", fontSize: 12 }}>
                                <div>{r.createdAt ? new Date(r.createdAt).toLocaleString() : "—"}</div>
                                <div style={{ marginTop: 4 }}>{r.updatedAt ? new Date(r.updatedAt).toLocaleString() : "—"}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ color: "#777" }}>No referred users found.</div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer / Pagination */}
      <div
        style={{
          padding: 12,
          borderTop: "1px solid #eee",
          background: "#fff",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}
      >
        <div>
          Page {page} / {totalPages} — {total} result{total !== 1 ? "s" : ""}
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={gotoPrev} disabled={page <= 1 || loading} style={{ padding: "8px 12px" }}>
            Prev
          </button>
          <button
            onClick={gotoNext}
            disabled={page >= totalPages || loading}
            style={{ padding: "8px 12px" }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReferUsers;
