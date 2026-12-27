# Lithuanian Name Days for Thunderbird

A small Thunderbird add-on that shows whose name day it is today in Lithuania.

![The panel of the add-on](docs/screenshot-en.png)

- today's names in the tooltip of the toolbar button and in its panel, with arrows for other days and the next four days below
- search by name, also without Lithuanian letters (`zydrune` finds Žydrūnė)
- click a name to mark it: when it has its name day, a number appears on the button
- "Write a greeting" opens a new message with a subject and a first line, nothing is sent by itself
- English and Lithuanian

It works offline. The add-on makes no network requests, collects nothing and cannot read your mail or address book. The marked names stay in your Thunderbird profile.

The calendar on the web: [Lithuanian name days](https://dovanasuvardu.lt/vardadieniai/) (in Lithuanian).

## Development

There is no build step, `src/` is the add-on. In Thunderbird open *Add-ons Manager → Debug Add-ons → Load Temporary Add-on* and pick `src/manifest.json`.

```
npm test                     # calendar logic, Node.js 22 or newer
python tools/pack.py         # dist/lithuanian-name-days-<version>.xpi
```

Tested with Thunderbird 153 ESR.

## License

Code: [MIT](LICENSE). Name day data (`src/data/namedays.js`): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), from [lietuviski-vardadieniai](https://github.com/ello-lithuania/lietuviski-vardadieniai).
