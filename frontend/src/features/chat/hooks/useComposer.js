import { useCallback, useRef, useState } from "react";

/** Input box state: value, auto-grow, Enter to send.
 * @param {(text: string) => void} onSend Called with the trimmed text.
 * @param {boolean} disabled Blocks sending while true.
 * @returns {{value: string, ref: object, handleChange: Function, handleKeyDown: Function, submit: Function}} Composer API.
 * @throws {never} Does not throw.
 */
export function useComposer(onSend, disabled) {
  const [value, setValue] = useState("");
  const ref = useRef(null);

  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, []);

  const submit = useCallback(() => {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue("");
    requestAnimationFrame(resize);
  }, [value, disabled, onSend, resize]);

  const handleChange = useCallback(
    (event) => {
      setValue(event.target.value);
      resize();
    },
    [resize],
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        submit();
      }
    },
    [submit],
  );

  return { value, ref, handleChange, handleKeyDown, submit };
}
