import { link, TELEGRAM } from '../site.js';
import { useFleet } from '../hooks.js';
import { DeviceSwitch, deviceUrl } from '../components/Device.jsx';
import { Code, Note } from '../components/Code.jsx';
import { fileSize, flashCommand, installPlan, longDate, tagOf } from '../ota.js';

const TOOLS = 'https://developer.android.com/tools/releases/platform-tools';

/** One guide for every phone: the files and commands come from the picked phone's release. */
export function Page() {
  const { device } = useFleet();
  const plan = installPlan(device);
  const images = plan?.images || [];
  const zip = plan?.zip.name || '<rom>.zip';
  const maker = device && <>@{device.maintainer} in the <a href={TELEGRAM}>Telegram group</a></>;

  return (
    <>
      <DeviceSwitch label="Your phone" device={device} />
      {plan && <p class="picked">Showing the build of {longDate(tagOf(plan.zip.name))} for <strong>{device.name}</strong> (<code>{device.codename}</code>).</p>}

      <h2 id="before-you-start">Before you start</h2>
      <ul>
        <li><strong>An unlocked bootloader.</strong> Unlocking erases the phone, so back up first.</li>
        <li><strong>A PC</strong> with the latest <a href={TOOLS}>Android platform-tools</a> (<code>adb</code> and <code>fastboot</code>).</li>
        <li><strong>The right phone.</strong> {device ? <>These steps are only for the {device.name}.</> : 'Every phone has its own files, and some need an extra step.'}</li>
        {device && (device.firmware
          ? <li><strong>No separate firmware.</strong> The ROM includes {device.firmware}, and Google apps.</li>
          : <li><strong>Firmware is not in the ROM.</strong> Ask {maker} which version your phone should be on. Google apps are included.</li>)}
      </ul>
      <Note><p><strong>Use ZeroOne Recovery or the built-in Updater.</strong> OrangeFox also works, as long as you don’t switch slots or change partitions while it installs.</p></Note>

      <h2 id="clean-flash">First install</h2>
      <p>Follow this when you come from the stock system or another ROM. It erases everything on the phone.</p>
      <ol class="guide">
        <li>
          <h3 id="step-1">Download the files</h3>
          {plan && images.length ? (
            <>
              <p>Save these in one folder on the PC:</p>
              <ul class="files">
                <li><a href={plan.folder + zip}><b>{zip}</b><span>{fileSize(device.build.size)}</span></a></li>
                {images.map((f) => <li key={f.name}><a href={plan.folder + f.name}><b>{f.name}</b></a></li>)}
              </ul>
            </>
          ) : plan ? <p>Get the ROM and its image files from the <a href={plan.page}>release folder</a>.</p>
            : <p>Get the ROM and every partition image from <a href={link('/download/')}>your phone’s download page</a>. Keep them in one folder on the PC.</p>}
          <p>Check the <a href="#verify">SHA-256 checksum</a> before flashing so recovery doesn’t stop with error 29.</p>
        </li>
        <li>
          <h3 id="step-2">Flash the images</h3>
          <p>Turn the phone off, then hold <strong>Volume down and Power</strong> until fastboot appears. Connect it to the PC, open a terminal in that folder and run:</p>
          {images.length ? <Code title="PC terminal">{[...images.map((f) => `$ ${flashCommand(f)}`), '$ fastboot reboot recovery'].join('\n')}</Code>
            : <Code title="Example: your phone may need other images">{'$ fastboot flash boot boot-<date>.img\n$ fastboot flash vendor_boot vendor_boot-<date>.img\n$ fastboot flash recovery recovery-<date>.img\n$ fastboot reboot recovery'}</Code>}
          <p>If it doesn’t start in recovery, turn it off and hold <strong>Volume up and Power</strong> until the logo appears. If touch doesn’t respond there, move with the volume keys and select with Power.</p>
        </li>
        <li>
          <h3 id="step-3">Format data</h3>
          <p>In ZeroOne Recovery, choose <strong>Factory reset</strong>, then <strong>Format data/factory reset</strong>, and confirm. This removes the old encryption.</p>
        </li>
        <li>
          <h3 id="step-4">Sideload the ROM</h3>
          <p>Go back, choose <strong>Install update</strong>, then <strong>ADB Sideload</strong>, and run:</p>
          <Code title="PC terminal">{`$ adb sideload ${zip}`}</Code>
          <p>The PC can stop at about 47%. That is normal. Wait until the phone says the install is complete.</p>
        </li>
        <li>
          <h3 id="step-5">Reboot</h3>
          <p>Choose <strong>Reboot to system</strong>. The first start takes a few minutes.</p>
        </li>
      </ol>

      <h2 id="updating">Updating</h2>
      <p>Open <strong>Settings, System, System updates</strong>. When a new build is out, tap <strong>Download</strong>, <strong>Install</strong>, then <strong>Reboot</strong>. Your apps and data are kept.</p>
      <p>On phones with A/B slots, the update installs in the background while you keep using the phone. If the new build doesn’t start, the phone goes back to the previous one.</p>
      <p>You can also pick a downloaded ZIP with <strong>Local update</strong> in the Updater, or sideload it in ZeroOne Recovery. Don’t format data when updating.</p>

      <h2 id="verify">Verify your download</h2>
      <p>If recovery stops with <strong>error 29</strong>, the ZIP is damaged or incomplete. Run this in the folder with the ROM and compare the result with its SHA-256{plan?.zip.sha ? <> (<code>{plan.zip.sha}</code>)</> : ' on the download page'}:</p>
      <Code title="Linux">{`$ sha256sum ${zip}`}</Code>
      <Code title="macOS">{`$ shasum -a 256 ${zip}`}</Code>
      <Code title="Windows PowerShell" plain>{`Get-FileHash .\\${zip} -Algorithm SHA256`}</Code>
      <p>If you also downloaded <code>SHA256SUMS</code> from the {plan ? <a href={plan.page}>release folder</a> : 'release folder'}, check every file at once on Linux with <code>sha256sum -c --ignore-missing SHA256SUMS</code>. If a checksum does not match, download that file again.</p>

      <h2 id="recovery-errors">Recovery error codes</h2>
      <p>When an A/B install or <code>adb sideload</code> fails in recovery, the number comes from <code>update_engine</code>:</p>
      <table>
        <thead><tr><th>Code</th><th>What it means</th><th>What to do</th></tr></thead>
        <tbody>
          <tr><td><code>9</code></td><td>Reading the package stopped part way.</td><td>Keep the cable connected and the PC awake, try another cable or direct USB port, and sideload again. For a file on storage, copy it again.</td></tr>
          <tr><td><code>10</code>, <code>11</code>, <code>13</code>, <code>21</code>, <code>23</code>, <code>27</code>, <code>28</code>, <code>29</code>, <code>32</code>, <code>38</code></td><td>The package is damaged or incomplete: its data does not match its checksums.</td><td>Check the <a href="#verify">SHA-256</a> and download the ZIP again.</td></tr>
          <tr><td><code>12</code>, <code>17</code>, <code>18</code>, <code>22</code>, <code>24</code>, <code>25</code>, <code>26</code>, <code>33</code>, <code>39</code></td><td>The package is signed with a different key than this recovery accepts.</td><td>Flash an official build with the official recovery, or flash the recovery image from the same build first.</td></tr>
          <tr><td><code>6</code></td><td>An incremental package does not match the installed build.</td><td>Use the full ROM ZIP instead.</td></tr>
          <tr><td><code>44</code>, <code>45</code></td><td>The package was made for a newer recovery.</td><td>Flash the recovery image from the same build first, then install again.</td></tr>
          <tr><td><code>51</code></td><td>The package is older than the installed build (downgrade).</td><td>Downgrading needs a clean start: <strong>Factory reset</strong>, then <strong>Format data/factory reset</strong>, then flash.</td></tr>
          <tr><td><code>4</code>, <code>7</code>, <code>8</code>, <code>14</code>, <code>15</code>, <code>16</code>, <code>20</code>, <code>47</code>, <code>56</code></td><td>Writing or checking the partitions of the other slot failed.</td><td>Reboot recovery and try again. If it repeats, check the ZIP SHA-256 and flash the build’s images first.</td></tr>
          <tr><td><code>5</code>, <code>63</code></td><td>The new build’s post-install step failed.</td><td>Reboot recovery and try again.</td></tr>
          <tr><td><code>48</code></td><td>The install was cancelled.</td><td>Flash again.</td></tr>
          <tr><td><code>52</code></td><td>The build was written, but its slot could not be made active.</td><td>Use <strong>Advanced</strong>, then <strong>Switch slot</strong>, and reboot.</td></tr>
          <tr><td><code>60</code></td><td>The new build does not fit in the super partition.</td><td>Make sure you downloaded the build for your exact device.</td></tr>
          <tr><td><code>61</code></td><td>A partition failed verification (the device reports corruption).</td><td>Flash the full package again. If it repeats, flash the firmware and images with fastboot.</td></tr>
          <tr><td><code>64</code></td><td>Overlayfs from <code>adb remount</code> is still active.</td><td>Boot the system, run <code>adb enable-verity</code>, reboot, then flash again.</td></tr>
          <tr><td><code>65</code></td><td>Another update is still being processed.</td><td>Wait or reboot recovery, then try again.</td></tr>
          <tr><td><code>66</code></td><td>This build is already installed in the other slot.</td><td>Reboot to start it.</td></tr>
        </tbody>
      </table>

      <h2 id="encryption">Turning encryption off</h2>
      <p>ZeroOne Recovery has <strong>Factory reset</strong>, then <strong>Format data &amp; change encryption</strong>, to turn forced encryption off or back on. The choice survives later formats and updates. Leave it on unless you have a strong reason: without it, anyone with the phone can read your data.</p>

      <h2 id="root">Root</h2>
      <p>The ROM has no root. Root can stop banking apps and Google Wallet from working.</p>
      {plan?.rootImage ? (
        <>
          <p>This build has an optional image with <strong>KernelSU-Next</strong>, made for its exact kernel. Download it from the <a href={`${deviceUrl(device)}#files`}>file list</a>, then in fastboot:</p>
          <Code title="PC terminal">{`$ ${flashCommand(plan.rootImage)}`}</Code>
          <p>To remove root, flash the normal <code>{plan.rootImage.part}</code> image from the same build.</p>
        </>
      ) : <p>{device ? <>There is no ready-made root image for this build.</> : 'Some phones have an optional KernelSU-Next image in their file list. Pick your phone above to see if yours does.'}</p>}
    </>
  );
}
