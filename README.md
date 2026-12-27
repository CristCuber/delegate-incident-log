# WCA incident log

A page for WCA Delegates: log incidents at a competition, count the common ones, and copy the result into the Incidents section of the Delegate report. English and Thai.

Entries are saved only in the browser that you use. They are not sent to a server and do not sync between devices. Clearing the site data deletes them, so use Backup: it saves every competition to one JSON file, which can be restored in any browser. The list of incidents shows how many entries are not in a backup yet, and closing a competition asks about them again.

The name of the open competition stays at the top of the page. Press it for My competitions, to switch, add, rename, close or delete, and to change the language. The first time, the page opens with this instead of the form; Log first, pick later skips it, and what was logged then goes to the first competition that you add.

To add a competition, type its name, or enter your WCA ID and pick from the competitions that you are a Delegate for. No sign-in is needed. The list comes from the public WCA API, so it has only announced competitions and works only for current Delegates. For a competition picked this way, the buttons of events that it does not hold are turned off; loading the list again takes any change to its events. Your WCA ID is kept in the browser, so the list loads by itself when you open My competitions. The WCA ID is sent to the WCA website when the list loads; your entries are not.

For these competitions the page also loads the public list of competitors. In the Competitor field, type part of a name, the start of a WCA ID, or the competitor number to fill in the name and WCA ID. The list is saved in the browser for use with no connection, is loaded again after 12 hours, and is not part of the backup.

The form also turns off rounds and attempts that the picked event does not have; the last round of an event is Final. When the competition has its groups on the WCA website, the group is filled in for the picked competitor and round. A group typed by hand is not changed.

On a phone, the form shows the event, round, attempt, competitor and what happened. The rest (WCA ID, group, time, decision, regulations, where it goes) is folded under More, which shows what is already filled in, and opens when you edit an incident.

On phones and narrow windows, the bar at the bottom switches between the form, the quick count, the incidents and the report. Wider windows show them side by side.

The topic Conduct sets the incident to "Send to WIC privately", which keeps it out of the report. The page says so when it happens, and pressing the topic again puts the old choice back. In the list, incidents set to this are closed until you press Show, and the earlier incidents of a competitor only say "Private note" for them.

Delegates of the same competition can put their logs together: one makes a backup and the other restores it. Incidents are merged and counts are added up, and restoring the same file again adds nothing.

Up to 6 photos can be attached to an incident. They are made smaller (1600 px at most), which also removes the location stored in the file, and are kept in the browser. Backups include them; the report text does not. Photos that no incident uses any more are deleted after about a day.

Share, on devices that have a share sheet, sends the report text to another app. Share this competition makes a file of the open competition for another Delegate, without the incidents set to "Send to WIC privately" or "Keep for myself"; it does not replace a backup.

When a competitor already has other incidents at the open competition, the form lists them, and says so if a warning was given. People are matched by WCA ID. Where one is missing, the name is used and the line says that it may be another person.

Pressing Provisional extra also marks the incident as needing follow-up, since it still has to be decided which result counts.

When the report has Thai text, Translate the Thai text collects it for a translator of your choice and puts the pasted translation back into the incidents. The page sends nothing itself. Names from the log and the competitor list are replaced by marks such as [P1]; nicknames and other private details have to be checked by hand.

After the report is sent, Close moves a competition to the Closed group of the list, and can delete its photos. Its entries stay, and it can be reopened.

- `index.html`: the whole app, with no build step
- `sw.js`: saves the page on the device, so that it opens with no connection after the first visit
- `regs.json`: numbers and texts of the WCA Regulations and Guidelines, version of April 1, 2026
- `manifest.webmanifest`, `icon-*.png`: the name and icon for a home screen shortcut, which opens in the browser

To host it on GitHub Pages: Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.

This is not an official WCA tool.
