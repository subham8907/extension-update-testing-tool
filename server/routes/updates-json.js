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

const state = require("../state");

/**
 * Serves a Firefox update manifest. See:
 * https://extensionworkshop.com/documentation/manage/updating-your-extension/
 */
module.exports = (req, res) => {
  const { geckoId, version, xpiHash } = state.getExtension();

  res.setHeader("Content-Type", "application/json");
  res.send(
    JSON.stringify(
      {
        addons: {
          [geckoId]: {
            updates: [
              {
                version,
                update_link: `http://${req.hostname}:${state.PORT}/extension.xpi`,
                update_hash: xpiHash
              }
            ]
          }
        }
      },
      null,
      2
    )
  );
};
