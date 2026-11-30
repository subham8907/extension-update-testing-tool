// Copyright 2026 Subham Mahesh

// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at

//     https://www.apache.org/licenses/LICENSE-2.0

// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/**
 * Utility file that contains helpers for creating Firefox add-on (.xpi) files
 * from an unpacked extension directory. Firefox add-ons are plain zip archives,
 * so no signing is performed here. Unsigned add-ons can only be installed in
 * Firefox Developer Edition, Nightly or ESR with xpinstall.signatures.required
 * set to false.
 */

const AdmZip = require("adm-zip");
const crypto = require("crypto");

/**
 * Returns a copy of `manifest` suitable for Firefox. The gecko ID and update
 * URL are set under browser_specific_settings, and Chrome's top-level
 * update_url (which Firefox does not support) is removed.
 *
 * If the manifest already declares a gecko ID it is kept. Otherwise
 * `fallbackId` is used.
 *
 * @param manifest Parsed manifest.json of the uploaded extension.
 * @param fallbackId Gecko ID to use if the manifest does not declare one.
 * @param updateUrl URL of the updates.json file served by this tool.
 */
module.exports.firefoxManifest = function (manifest, fallbackId, updateUrl) {
  const firefox = JSON.parse(JSON.stringify(manifest));

  // `applications` is the legacy name for `browser_specific_settings`.
  const settings = firefox.browser_specific_settings ?? firefox.applications;
  delete firefox.applications;
  delete firefox.update_url;

  const gecko = settings?.gecko ?? {};

  firefox.browser_specific_settings = {
    ...settings,
    gecko: {
      ...gecko,
      id: gecko.id ?? fallbackId,
      update_url: updateUrl
    }
  };

  return firefox;
};

/**
 * Packs the unpacked extension directory into an .xpi buffer.
 *
 * @param unpackedFolder Location of unpacked extension.
 * @returns The packed add-on and its SHA-256 hash (as used by updates.json).
 */
module.exports.createXpi = async function (unpackedFolder) {
  const zip = new AdmZip();
  await zip.addLocalFolderPromise(unpackedFolder);
  const packed = await zip.toBufferPromise();

  return {
    packed,
    hash: `sha256:${crypto.createHash("sha256").update(packed).digest("hex")}`
  };
};
