/**
 * Snap & Snack — Google Form Registration Webhook (Google Apps Script)
 *
 * SETUP:
 * 1. Open your Google Form -> click the three-dots menu (top-right) -> "Script editor".
 * 2. Paste this entire file into Code.gs and update SITE_URL below to your deployed URL.
 * 3. Set the Script Property:
 *    - In Apps Script, open Project Settings (gear icon) -> Script Properties -> "Add script property".
 *    - Property: INTAKE_WEBHOOK_SECRET
 *    - Value:    (the exact same secret configured in your app's INTAKE_WEBHOOK_SECRET env var)
 * 4. Add the trigger:
 *    - Open Triggers (clock icon) -> "+ Add Trigger".
 *    - Choose function: onFormSubmit
 *    - Select event source: From form
 *    - Select event type: On form submit
 *    - Save and authorize when prompted.
 * 5. Test manually by selecting `testSubmit` in the editor toolbar and clicking Run.
 */

const SITE_URL = "https://YOUR-SITE.vercel.app";

/**
 * Form submit trigger handler.
 * Reads "Full name" and "Email" by question title and posts to SITE_URL + "/api/intake".
 */
function onFormSubmit(e) {
  if (!e || !e.response) {
    Logger.log("onFormSubmit called without form response event.");
    return;
  }

  var fullName = "";
  var email = "";

  var itemResponses = e.response.getItemResponses();
  for (var i = 0; i < itemResponses.length; i++) {
    var item = itemResponses[i];
    var title = String(item.getItem().getTitle() || "").trim();
    var answer = String(item.getResponse() || "").trim();

    if (title === "Full name") {
      fullName = answer;
    } else if (title === "Email") {
      email = answer;
    }
  }

  if (!fullName || !email) {
    Logger.log("Missing required form answers for 'Full name' or 'Email'.");
    return;
  }

  sendToIntake_({
    full_name: fullName,
    email: email,
  });
}

/**
 * Manual test helper — run directly from the Apps Script editor.
 */
function testSubmit() {
  sendToIntake_({
    full_name: "Test Guest",
    email: "test.guest@example.com",
  });
}

/**
 * Signs and posts the JSON payload to /api/intake, retrying once on 5xx or network error.
 *
 * Exact signed-string format:
 *   `${timestamp}.${rawBody}`
 * where:
 *   - `timestamp` is Unix epoch seconds as a string: Math.floor(Date.now() / 1000).toString()
 *   - `rawBody`   is the exact JSON.stringify(...) string sent as the HTTP request body
 * Signed with HMAC-SHA256 using INTAKE_WEBHOOK_SECRET and encoded as lowercase hex.
 */
function sendToIntake_(payloadObj) {
  var secret = PropertiesService.getScriptProperties().getProperty("INTAKE_WEBHOOK_SECRET");
  if (!secret) {
    Logger.log("Missing Script Property: INTAKE_WEBHOOK_SECRET");
    return;
  }

  var url = SITE_URL.replace(/\/+$/, "") + "/api/intake";
  var rawBody = JSON.stringify(payloadObj);

  for (var attempt = 1; attempt <= 2; attempt++) {
    var timestamp = Math.floor(Date.now() / 1000).toString();
    var message = timestamp + "." + rawBody;
    var signatureBytes = Utilities.computeHmacSha256Signature(message, secret);
    var signatureHex = bytesToHex_(signatureBytes);

    try {
      var response = UrlFetchApp.fetch(url, {
        method: "post",
        contentType: "application/json",
        headers: {
          "x-timestamp": timestamp,
          "x-signature": signatureHex,
        },
        payload: rawBody,
        muteHttpExceptions: true,
      });

      var code = response.getResponseCode();
      if (code >= 200 && code < 300) {
        Logger.log("Intake succeeded with HTTP " + code);
        return;
      }

      var shortBody = String(response.getContentText() || "").slice(0, 200);
      Logger.log("Intake failed (attempt " + attempt + "): HTTP " + code + " - " + shortBody);

      // Retry once only on 5xx server errors
      if (code >= 500 && code < 600 && attempt === 1) {
        Utilities.sleep(500);
        continue;
      }
      return;
    } catch (err) {
      Logger.log("Intake network error (attempt " + attempt + "): " + String(err));
      if (attempt === 1) {
        Utilities.sleep(500);
        continue;
      }
    }
  }
}

/**
 * Converts a byte array from Utilities.computeHmacSha256Signature to lowercase hex.
 */
function bytesToHex_(bytes) {
  var hex = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i] & 0xff;
    hex.push((b < 16 ? "0" : "") + b.toString(16));
  }
  return hex.join("");
}
