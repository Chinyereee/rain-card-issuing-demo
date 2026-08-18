import { NextRequest, NextResponse } from "next/server";

/**
 * MOCK ENDPOINT — not connected to Rain's live API.
 *
 * Shape modeled on Rain's publicly documented sandbox flow for creating a
 * user application (see the Rain + Crossmint integration guide:
 * https://docs.crossmint.com/wallets/guides/wallet-extensions/credit-cards).
 * That guide calls `POST {RAIN_API_URL}/issuing/applications/user` and notes
 * that passing "approved" as lastName skips KYC verification in sandbox mode.
 *
 * Real sandbox credentials are provisioned by Rain as part of a partner
 * onboarding process, not self-serve, so this route stands in for that
 * server call. Everything below — field names, the KYC shortcut, the
 * response shape — mirrors the documented pattern; it just never leaves
 * this machine.
 */

interface CreateApplicationBody {
  firstName: string;
  lastName: string;
  email: string;
  walletAddress: string;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidWallet(address: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

function last4FromSeed(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return String(1000 + (hash % 9000));
}

export async function POST(req: NextRequest) {
  let body: Partial<CreateApplicationBody>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const { firstName, lastName, email, walletAddress } = body;
  const missing = ["firstName", "lastName", "email", "walletAddress"].filter(
    (key) => !body[key as keyof CreateApplicationBody]
  );

  if (missing.length > 0) {
    return NextResponse.json(
      {
        error: "missing_fields",
        message: `Missing required field(s): ${missing.join(", ")}`,
      },
      { status: 422 }
    );
  }

  if (!isValidEmail(email!)) {
    return NextResponse.json(
      { error: "invalid_email", message: "email is not a valid address." },
      { status: 422 }
    );
  }

  if (!isValidWallet(walletAddress!)) {
    return NextResponse.json(
      {
        error: "invalid_wallet_address",
        message: "walletAddress must be a 20-byte hex address (0x...).",
      },
      { status: 422 }
    );
  }

  // Sandbox shortcut, as documented: lastName "approved" skips KYC review.
  const kycSkipped = lastName!.trim().toLowerCase() === "approved";
  const applicationId = `app_${Math.random().toString(36).slice(2, 10)}`;

  if (!kycSkipped) {
    return NextResponse.json(
      {
        applicationId,
        status: "pending_review",
        user: { firstName, lastName, email, walletAddress },
        card: null,
        message:
          "Application submitted. In sandbox, set lastName to \"approved\" to skip KYC and issue a card immediately.",
      },
      { status: 201 }
    );
  }

  return NextResponse.json(
    {
      applicationId,
      status: "approved",
      user: { firstName, lastName, email, walletAddress },
      card: {
        id: `card_${Math.random().toString(36).slice(2, 10)}`,
        brand: "Visa",
        last4: last4FromSeed(walletAddress! + email!),
        fundingModel: "stablecoin_balance",
        expiryMonth: 12,
        expiryYear: new Date().getFullYear() + 3,
      },
      message: "KYC skipped in sandbox mode. Card issued.",
    },
    { status: 201 }
  );
}
