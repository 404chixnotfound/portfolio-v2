import { Check } from "lucide-react";
import { useState } from "react";

const ROLES = ["Designer", "Co-founder", "Developer"];

export function RoleBoard() {
  const [filled, setFilled] = useState<string[]>([]);
  const done = filled.length === ROLES.length;
  return (
    <div className="roles">
      <ul>
        {ROLES.map((role) => {
          const isFilled = filled.includes(role);
          return (
            <li key={role} className={isFilled ? "is-filled" : undefined}>
              <span className="role-name">{role}</span>
              <button
                type="button"
                className="btn"
                aria-pressed={isFilled}
                onClick={() => setFilled((now) => (isFilled ? now.filter((r) => r !== role) : [...now, role]))}
              >
                {isFilled ? (
                  <>
                    Filled <Check aria-hidden />
                  </>
                ) : (
                  "Accept request"
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite">
        {done ? "Every role is filled. Time to build." : `${ROLES.length - filled.length} of ${ROLES.length} roles still open`}
      </p>
    </div>
  );
}
