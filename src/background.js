// Keeps the toolbar button up to date: the tooltip lists today's names and the
// badge shows how many of the names marked by the user celebrate today.
import { addDays, namesOn } from "./calendar.js";

async function refresh() {
  const now = new Date();
  const names = namesOn(now);
  const { marked = [] } = await messenger.storage.local.get("marked");
  const count = names.filter((name) => marked.includes(name)).length;

  await messenger.action.setTitle({
    title: names.length
      ? messenger.i18n.getMessage("buttonTitle", names.join(", "))
      : messenger.i18n.getMessage("name"),
  });
  await messenger.action.setBadgeBackgroundColor({ color: "#c4532e" });
  await messenger.action.setBadgeText({ text: count ? String(count) : "" });

  const tomorrow = addDays(now, 1);
  tomorrow.setHours(0, 0, 5, 0);
  await messenger.alarms.create("midnight", { when: tomorrow.getTime() });
}

messenger.runtime.onInstalled.addListener(refresh);
messenger.runtime.onStartup.addListener(refresh);
messenger.alarms.onAlarm.addListener(refresh);
messenger.storage.onChanged.addListener(refresh);

// The add-on was switched off and on again: neither event above fires then.
if (!(await messenger.alarms.get("midnight"))) await refresh();
