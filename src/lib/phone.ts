/** Turns a phone number into WhatsApp's digits-only international format, or "" if it isn't usable.
 *  Pakistani local numbers like 0300 1234567 become 923001234567. */
export function waDigits(phone?: string) {
  let d = (phone ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0") && d.length === 11) d = "92" + d.slice(1);
  if (d.startsWith("3") && d.length === 10) d = "92" + d; // 300 1234567
  return d.length >= 10 && d.length <= 15 ? d : "";
}
