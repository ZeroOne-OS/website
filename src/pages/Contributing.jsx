import { link, TELEGRAM } from '../site.js';
import { Code, Note } from '../components/Code.jsx';
import * as I from '../components/Icons.jsx';

const H2 = ({ id, children }) => (
  <h2 id={id}><a class="anchor" href={`#${id}`} aria-hidden="true">#</a>{children}</h2>
);

const WAYS = [
  [I.Code, 'Fix a bug', 'Find the root cause, test it on a device, send the fix.', '#workflow'],
  [I.Branch, 'Port a feature', 'One change at a time, with the original author kept.', '#credit'],
  [I.Globe, 'Translate', "Strings for ZeroOne's own apps, in your language.", '#translations'],
  [I.Bug, 'Report a bug', 'Include steps to reproduce the issue and a log if available.', '/wiki/bug-reports/'],
  [I.Book, 'Improve the docs', 'Every wiki page has an edit link at the bottom.', '#this-site'],
  [I.Heart, 'Test new builds', 'Try a build for your device and report any issues you find.', TELEGRAM],
];

const BRANCHES = [
  ['zero-17', 'The ROM: the manifest, frameworks, apps, vendor/lineage and the other forks'],
  ['<codename>-17', 'One phone: its device tree, vendor files and usually its kernel. For example garnet-17 or onyx-17'],
  ['<soc>-17', 'Code shared by phones with the same chip, such as the audio HAL. For example sm8735-17'],
];

const STEPS = [
  ['Fork the repository on GitHub', <>The repo name is the project's <code>name</code> in the <a href={link('/wiki/repositories/')}>manifest</a>, without the <code>ZeroOne-OS/</code> part. <code>frameworks/base</code> is <code>android_frameworks_base</code>.</>],
  ['Branch from the manifest revision', <>Inside your synced tree, <code>m/zero-17</code> is repo's name for the revision the manifest pins. Start your branch there.</>],
  ['Build and test on a real device', <>Build with <code>m zeroone</code>, flash it, and use the feature you touched. Note the device and build: it goes in the pull request.</>],
  ['Push to your fork and open a pull request', <>Open it against the working branch from the table above. Use the <a href="#checklist">checklist</a> in the description.</>],
];

const RULES = [
  ['No SELinux shortcuts', <>No permissive domains and no broad <code>allow</code> rules. Investigate the denial and grant only the access the feature needs.</>],
  ["Fix, don't disable", 'If a feature misbehaves, find the root cause instead of turning the feature off.'],
  ['Device-specific changes stay opt-in', 'A change in a shared repo that only one device needs goes behind a property or a build flag that defaults to the old behavior.'],
  ['One logical change per commit', "Don't mix a fix with formatting changes or unrelated cleanups. Keep each commit focused on one change."],
  ['Keep upstream close', "Don't reformat or move upstream code you don't need to change. Keeping the diff focused makes it easier to merge future LineageOS changes."],
  ['Test on a real device', 'Say in the pull request what you tested and on which build. Include the behavior you checked on the device.'],
];

const CHECKLIST = [
  <>It targets the repository’s working branch, such as <code>zero-17</code>.</>,
  'Each commit is one logical change, and its message says why.',
  'Ported commits keep their original author, and your changes are noted.',
  'It was built and tested on a real device. The description says which device and build.',
  'No new SELinux denials, and no permissive domains.',
  'Device-only behavior is behind a property or build flag.',
];

export function Contributing() {
  return (
    <>
      <h1>Contributing</h1>
      <p class="lede">You can help with bug fixes, feature ports, translations, testing, or documentation. If you plan to send code, this guide explains where to put it and what to include in your pull request.</p>

      <H2 id="ways">Ways to help</H2>
      <p>You don't need to know Android internals to help. Pick what fits you:</p>
      <div class="ways">
        {WAYS.map(([Icon, h, p, href]) => (
          <a key={h} href={link(href)}><Icon size={20} class="ways-i" /><b>{h}</b><span>{p}</span></a>
        ))}
      </div>

      <H2 id="before">Before you start</H2>
      <ul class="ticks">
        <li><I.Check size={16} /><span><strong>Sync the source</strong> by following <a href={link('/wiki/build/')}>Build ZeroOne OS</a>. You need a tree that builds before you change it.</span></li>
        <li><I.Check size={16} /><span><strong>Find the right repository</strong> in the <a href={link('/wiki/repositories/')}>repository map</a>. Most ROM changes live in a <code>ZeroOne-OS/android_*</code> fork.</span></li>
        <li><I.Check size={16} /><span><strong>Talk first about big changes.</strong> For a new feature or a large refactor, ask in the <a href={TELEGRAM}>Telegram group</a> before starting the work.</span></li>
      </ul>

      <H2 id="branches">Branches</H2>
      <p>Send your pull request to the branch used by the current manifest. The table lists branches for the Android 17 release.</p>
      <div class="table-box">
        <table>
          <thead><tr><th>Branch</th><th>Used by</th></tr></thead>
          <tbody>
            {BRANCHES.map(([b, use]) => <tr key={b}><td><code class="br">{b}</code></td><td>{use}</td></tr>)}
          </tbody>
        </table>
      </div>
      <p>The number is the Android version. The default branch on GitHub is always the working one: some kernel repositories use the kernel version instead, such as <code>6.12.y</code>.</p>

      <H2 id="workflow">From fork to pull request</H2>
      <ol class="timeline">
        {STEPS.map(([h, p], i) => (
          <li key={h}><span class="timeline-n">{i + 1}</span><b>{h}</b><p>{p}</p></li>
        ))}
      </ol>
      <Code title="Terminal">{`
$ cd ~/zeroone/frameworks/base
$ git checkout -b my-fix m/zero-17
# edit, build, test on a device
$ git commit
$ git push https://github.com/<you>/android_frameworks_base my-fix
`}</Code>
      <Note info><p><strong>Keep your branch up to date</strong> with <code>repo sync</code> and <code>git rebase m/zero-17</code>, not merge commits. Push fixes from review to the same branch: the pull request updates itself.</p></Note>

      <H2 id="commits">Commit messages</H2>
      <p>ZeroOne follows the AOSP and LineageOS style. Each part of the message has a job:</p>
      <div class="anatomy">
        <div class="anatomy-msg">
          <span class="a-comp">btif_av:</span> <span class="a-subj">Allow keeping the codec on a GAME/MEDIA context switch</span>{'\n\n'}
          <span class="a-body">When music and a game play together, the GAME/MEDIA metadata switch reconfigures the A2DP codec. On some offload HALs that ends the offload session while the other stream still holds the path, and playback stops.</span>{'\n\n'}
          <span class="a-body">Add bluetooth.a2dp.source.keep_codec_on_context_switch (default false).</span>
        </div>
        <ul class="anatomy-keys">
          <li><b class="a-comp">component:</b>The directory, module or app it touches.</li>
          <li><b>Subject</b>Imperative mood, at most about 72 characters, no period.</li>
          <li><b>Body</b>Why: what was broken, how to see it, and why this fix is right. The diff already shows what changed.</li>
        </ul>
      </div>
      <div class="compare">
        <div class="good"><span>Good</span><code>Settings: Fix crash when opening Dual Apps</code><code>audio: Route voice calls through PAL on mydevice</code></div>
        <div class="bad"><span>Avoid</span><code>fixed some stuff</code><code>Update Settings.java + formatting.</code></div>
      </div>

      <H2 id="credit">Credit the original author</H2>
      <p>When you port a change from another project, <strong>keep its author</strong>. Use <code>git cherry-pick</code> or <code>git am</code>, which keep the author for you, or set <code>--author</code> by hand:</p>
      <Code title="Terminal">{`
$ git fetch https://github.com/<project>/android_frameworks_base <branch>
$ git cherry-pick <commit>
# or, when you rewrite the change by hand
$ git commit --author="Original Author <author@example.com>"
`}</Code>
      <p>Note your own changes at the end of the message, so the history shows who did what:</p>
      <Code title="Commit message" plain>{`
SystemUI: Add Quick Tap tile

[Your Name: Adapted to ZeroOne's Settings layout]
`}</Code>
      <p>Port features one change at a time. Don't copy a whole repository from another ROM, and don't squash someone else's work into one commit under your name.</p>

      <H2 id="rules">Rules for changes</H2>
      <div class="rule-grid">
        {RULES.map(([h, p]) => <div class="rule" key={h}><b>{h}</b><p>{p}</p></div>)}
      </div>

      <H2 id="checklist">Pull request checklist</H2>
      <p>Copy this into the pull request description and tick what applies:</p>
      <ul class="checklist">
        {CHECKLIST.map((c, i) => (
          <li key={i}><label><input type="checkbox" /><span>{c}</span></label></li>
        ))}
      </ul>

      <H2 id="review">After you open it</H2>
      <ol class="steps">
        <li><strong>Review</strong>The maintainer reads the change and may ask questions or for changes. Answer in the pull request so the discussion stays in one place.</li>
        <li><strong>Updates</strong>Push fixes to the same branch. Rewrite your own commits if that keeps the history clean.</li>
        <li><strong>Merge</strong>Once it is merged, the change ships in the next build and OTA. Thank you!</li>
      </ol>

      <H2 id="translations">Translations</H2>
      <p>Translations for ZeroOne's own apps (ZeroOne Hub, Phone, Messages, Contacts, Gallery) are welcome as pull requests to their <code>res/values-&lt;lang&gt;/strings.xml</code>. Copy the English <code>res/values/strings.xml</code>, translate the text and keep every <code>name</code> and placeholder such as <code>%1$s</code> as it is.</p>
      <p>Translations for LineageOS apps go to <a href="https://crowdin.com/project/lineageos">LineageOS on Crowdin</a>, and reach ZeroOne with the next rebase.</p>

      <H2 id="this-site">This website</H2>
      <p>Every wiki page has an <strong>Edit this page on GitHub</strong> link at the bottom. The site is a small Preact app, prerendered to static HTML: most guides are plain HTML files in <code>src/content/wiki/</code>. See the <a href="https://github.com/ZeroOne-OS/website">website repository</a> for how to run it locally.</p>

      <div class="help">
        <div><b>Not sure where to start?</b><span>Ask in the Telegram group. Someone will point you to a good first change.</span></div>
        <a class="btn primary" href={TELEGRAM}>Join the Telegram group</a>
      </div>
    </>
  );
}
