"use client";

import { useActionState, useState } from "react";
import { sendReply } from "./send-reply";

export default function ReplyBox({ onClose }: { onClose: () => void }) {
  const [state, action, sending] = useActionState(sendReply, { sent: false, error: "" });
  const [message, setMessage] = useState("");

  return (
    <dialog className="reply" ref={(el) => (el && !el.open ? el.showModal() : undefined)} onClose={onClose}>
      {state.sent ? (
        <>
          <p role="status">Sent to LALA. Thank you for writing.</p>
          <div className="buttons">
            <button type="button" className="next" onClick={onClose}>
              End
            </button>
          </div>
        </>
      ) : (
        <form action={action}>
          <label htmlFor="message">If you want to say anything.</label>
          <textarea
            id="message"
            name="message"
            rows={5}
            maxLength={2000}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <p role="alert">{state.error}</p>
          {/* An empty box just ends. Once she has typed, the button says that it sends. */}
          <div className="buttons">
            {message.trim() ? (
              <>
                <button type="button" onClick={onClose}>
                  Close
                </button>
                <button key="send" type="submit" className="next" disabled={sending}>
                  {sending ? "Sending…" : "Send & end"}
                </button>
              </>
            ) : (
              <button key="end" type="button" className="next" onClick={onClose}>
                End
              </button>
            )}
          </div>
        </form>
      )}
    </dialog>
  );
}
