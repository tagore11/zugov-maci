/**
 * Every string this app shows a reader, in English.
 *
 * lib/copy/tr.ts holds the same shape in Turkish, and the type of this object
 * is what keeps the two in step: a key added here and forgotten there fails
 * the build. Sentences the counting rules write live with the rules, in
 * lib/core/mechanisms/text.ts. Model prompts live in lib/llm/lang.
 */

export const en = {
  app: {
    title: "ZuGov",
    tagline: "Private, verifiable decisions for communities",
    description:
      "ZuGov records what each member actually wants, summarises long proposals with an open source model that cites its sources, and lets a community compare nine counting rules on the same ballots.",
    language: "Language",
    sourceCode: "Source code",
  },

  wallet: {
    signInWithoutWallet: "Continue without an account",
    signingIn: "Signing in",
    localAccountNote: "created on this device",
    signOut: "Sign out",
    walletConnect: "Connect wallet",
    walletConnecting: "Opening wallet",
    walletSign: "Sign and enter",
    walletSigning: "Confirm in your wallet",
    walletSignatureExplanation:
      "Your wallet will ask for a signature. This is not a transaction, nothing is written to a chain, and you pay no fee. The signature only proves the wallet is yours.",
    noWalletExplanation:
      "This identity is kept only in this browser and carries no funds. Clear the browser data and it is gone, so use email or Google if you want to come back on another device.",
    connectFirst: "Connect your wallet first.",
    declined: "You declined the signature.",
    failed: "Sign-in could not be completed.",
  },

  auth: {
    google: "Continue with Google",
    or: "or",
    emailLabel: "Email address",
    emailPlaceholder: "name@example.org",
    sendCode: "Email me a code",
    sendingCode: "Sending",
    codeLabel: "Six-digit code",
    codeSentTo: (email: string) => `A code is on its way to ${email}. It works for ten minutes.`,
    enter: "Sign in",
    entering: "Signing in",
    useDifferentEmail: "Use a different address",
    otherWays: "Other ways to sign in",
    fewerWays: "Fewer options",
    privacyNote:
      "Your email address is used to sign you in and for nothing else. Your vote is stored under an address derived from it, and the email itself is never written next to a ballot.",
    methodEmail: "signed in by email",
    methodGoogle: "signed in with Google",
    invalidEmail: "That does not look like an email address.",
    tooSoon: "A code was sent a moment ago. Wait a minute before asking for another.",
    mailNotConfigured: "Email sign-in is not set up on this server yet.",
    mailFailed: "The code could not be sent. Try again in a minute.",
    wrongCode: "That code is not right.",
    expiredCode: "That code has expired. Ask for a new one.",
    tooManyAttempts: "Too many wrong attempts. Ask for a new code.",
    googleNotConfigured: "Google sign-in is not set up on this server yet.",
    googleFailed: "Google sign-in could not be completed.",
    googleUnverified: "Google has not verified this email address, so it cannot be used to sign in.",
    backendDown: "The governance backend did not answer, so the session could not be opened.",
    mailSubject: (code: string) => `${code} is your ZuGov sign-in code`,
    mailBody: (code: string) =>
      `Your ZuGov sign-in code is ${code}.\n\nIt works for ten minutes. If you did not ask for it, you can ignore this message.`,
  },

  access: {
    signInFirst: "Sign in first.",
    notYourBallot: "A preference can only be saved for the account that is signed in.",
    cannotVote: "Your membership in this community does not allow voting.",
    cannotOpen: "Your membership in this community does not allow opening decisions.",
  },

  modelBadge: {
    checking: "checking model status",
    serverSuffix: "on this community's server",
    fallback: "no model running, summaries are extracts from the text",
    checkFailed: "could not check",
  },

  home: {
    heading: "Say what you want in your own words. The counting comes after.",
    intro:
      "A community loses two things when it decides: why something was proposed, and what people actually want. ZuGov records both. The counting rule is attached last, and it can change without anyone voting again.",
    signInTitle: "Sign in",
    communitiesTitle: "Communities",
    communitiesHint: "Enter a community, see its decisions, open your own.",
    howTitle: "How a decision runs",
    how: [
      {
        term: "The proposal is read for you",
        body: "Long proposals and attached files are summarised by an open source model. Every line of the summary points at the passage it came from, so you can check it instead of trusting it.",
      },
      {
        term: "You say what you want, once",
        body: "For each option: yes, no, or no preference, and which one matters most. You can also write it in your own words and correct the draft.",
      },
      {
        term: "The rule is chosen in the open",
        body: "The same ballots are counted under nine rules. If changing the rule changes the winner, the result page says so before anyone calls it settled.",
      },
    ],
    rulesTitle: "Counting rules",
    rulesHint: "Each one is a different reading of the same recorded preferences.",
    facts: {
      localTerm: "No outside AI service",
      localBody:
        "The model is open source and runs on this community's own server, or in your browser if you choose. Proposals and preferences are not sent to an AI company.",
      noAiVoteTerm: "The AI has no vote",
      noAiVoteBody: "It summarises and drafts. It never enters the tally, and nothing is saved without your confirmation.",
      ruleChangesTerm: "The result can be checked",
      ruleChangesBody: "Every decision publishes a receipt with all ballots and no names. Anyone can recount it on their own machine.",
    },
  },

  communityList: {
    loadFailed: "Communities could not be loaded.",
    backendDown: (detail: string) => `The governance backend may be down. ${detail}`,
    empty: "No communities yet.",
    typeUnion: "union",
    typeCommunity: "community",
    subCommunitySuffix: ", sub-community",
    approvalRequiredSuffix: ", joining needs approval",
    openSuffix: ", open to join",
    loadFailedGeneric: "Could not load.",
  },

  communityRoom: {
    backToCommunities: "Communities",
    notFound: "Community not found.",
    signedOutHint: "You can view the decisions. Sign in to join and vote.",
    memberOfCommunityPrefix: "In this community you are",
    memberTierFallback: "a member",
    canVoteSuffix: ", you can vote",
    cannotVoteSuffix: ", you cannot vote",
    canCreateProposalsSuffix: ", you can open decisions",
    pendingApproval: "Your request to join is awaiting approval.",
    notAMember: "You are not a member of this community.",
    approvalOnly: "Joining needs approval.",
    join: "Join",
    joining: "Joining",
    joinFailed: "Could not join.",
    decisionsTitle: "Decisions",
    openDecision: "Open a decision",
    noDecisions: "No decisions in this community yet.",
    tierCannotCreate: (tierLabel: string) =>
      `You are at the ${tierLabel} tier in this community, and this tier cannot open decisions. Someone with membership rights can raise your tier.`,
    participantCount: "participants",
  },

  decisionPage: {
    backToDecisions: "Decisions",
    seeResult: "See the result",
    participantCount: "participants",
  },

  groundingPanel: {
    readingText: "Reading",
    whatDoesTheTextSay: "What does the text say?",
    notInRationale: "Not mentioned in the rationale.",
    questioning: "Questioning",
    auditSixQuestions: "Question it with six prompts",
    generationFailed: "Could not generate.",
    unknownError: "Unknown error.",
  },

  summary: {
    title: "Summary with sources",
    proposalText: "The proposal text",
    passages: (count: number) => `${count} ${count === 1 ? "passage" : "passages"}`,
    summarise: "Summarise",
    summariseOnDevice: "Summarise in this browser",
    working: (done: number, total: number) => `Reading part ${done} of ${total}`,
    stop: "Stop",
    downloadNote: (megabytes: number) =>
      `This downloads an open source model of about ${megabytes} MB into your browser once. After that the text never leaves this device.`,
    downloading: (percent: number) => `Downloading the model, ${percent}%`,
    noWebGpu: "This browser cannot run a model on the device. A recent Chrome, Edge or Safari on a computer can.",
    deviceFailed: "The model could not be started in this browser.",
    source: (passage: number) => `Source: passage ${passage}`,
    showSource: "Show the source",
    empty: "Nothing in this part could be tied to a sentence in the text, so nothing is shown.",
    coverage: (read: number, total: number) => `${read} of ${total} passages read`,
    extractNote: "No model is running, so these are sentences taken from the text as written.",
    byServer: (model: string) => `${model} on this community's server`,
    byDevice: (model: string) => `${model} in this browser`,
    byExtract: "extract, no model",
    droppedNote: (count: number) =>
      `${count} ${count === 1 ? "line was" : "lines were"} left out because the model could not point at a sentence in the text.`,
    failed: "The summary could not be produced.",
  },

  documents: {
    label: "Files",
    hint: "PDF, Word, text or Markdown, up to 10 MB each. They are read into text so the summary can cite them.",
    add: "Attach files",
    remove: "remove",
    uploading: (name: string) => `Reading ${name}`,
    tooLarge: "That file is larger than 10 MB.",
    unsupported: "Only PDF, Word (.docx), text and Markdown files can be read.",
    unreadable: "No text could be read from that file. A scanned PDF has no text layer.",
    tooMany: "A decision can carry at most eight files.",
    failed: (name: string) => `${name} could not be attached.`,
  },

  decisionFlow: {
    stepLabels: ["Proposal", "Options", "Importance", "Confirm"],
    supportSteps: {
      for: "Yes",
      neutral: "No preference",
      against: "No",
    },
    signInToParticipate: "Sign in to participate",
    cannotVoteTitle: "You cannot vote in this community",
    cannotVoteHint: "Your membership tier is not open to voting.",
    start: "Start",
    writeInsteadOfMarking: "Write in your own words instead of marking one by one",
    whatDoYouThink: "What do you think?",
    writePlaceholder: "What you want, what you don't.",
    reading: "Reading",
    mark: "Mark",
    cancel: "Cancel",
    mostImportantQuestion: "Which one matters most to you?",
    proceed: "Continue",
    back: "Back",
    yourVoteSays: "Your vote says",
    alreadyVoted: "You already voted with this account. This replaces the earlier one.",
    saving: "Saving",
    confirm: "I confirm",
    next: "Next",
    cannotAccept: "I can't accept this.",
    readFailed: "Could not read.",
    saveFailed: "Could not save.",
    unknownError: "Unknown error.",
  },

  newDecision: {
    back: "Back",
    heading: "Open a decision",
    titleLabel: "Decision title",
    titlePlaceholder: "Where should the shared space's budget go?",
    bodyLabel: "Rationale",
    bodyPlaceholder: "Why we're deciding, what constraints exist, what information we don't have.",
    optionsLabel: "Options",
    optionPlaceholder: (index: number) => `Option ${index}`,
    addOption: "add an option",
    ruleLabel: "Counting rule",
    ruleHint:
      "The rule you pick now isn't final. Everyone writes their preference once, and if you change the rule later, nobody has to vote again.",
    opening: "Opening",
    open: "Open the decision",
    openFailed: "The decision could not be opened.",
    unknownError: "Unknown error.",
  },

  result: {
    backToDecision: "Back to the decision",
    participantCount: "participants",
    noResultYetTitle: "No result yet",
    noResultYetHint: "Once the first preference is recorded, the result and the rule comparison will appear here.",
    byRule: (mechanismName: string) => `under the ${mechanismName} rule`,
    noWinner: "No option stands out",
    closeContest: "The top two options are very close. This result should not be treated as settled.",
    redLinesTitle: "Red lines",
    redLineCount: (count: number) => `: ${count} ${count === 1 ? "person" : "people"} said they cannot accept this.`,
    verdictTitle: {
      robust: "The room decided",
      leaning: "The result holds but is contested",
      contested: "The rule is deciding",
    },
    verdictBody: {
      robust: (count: number) => `All ${count} counting rules pick the same option.`,
      leaning: "Most rules land on the same result, one diverges.",
      contested: "Changing the rule changes the winner. Don't treat this as settled without discussing it.",
    },
    currentRule: "current rule",
    noWinnerShort: "no winner",
    verifyTitle: "Verify this result yourself",
    verifyBody: "The receipt has every ballot and no names. Download it, count it on your own machine, compare the signature. You don't have to trust us.",
    signatureLabel: "signature",
    openReceipt: "Open the receipt",
  },

  grounding: {
    /** Reader-facing label for each of the six audit questions. Not sent to the model. */
    auditQuestions: {
      assumptions: "What assumptions have to be true for this proposal to work?",
      baseRates: "How often have similar decisions worked out in the past? What's the point of comparison?",
      counterarguments: "What is the strongest argument against this?",
      reversibility: "If this goes badly, how easy and how costly is it to undo?",
      affectedParties: "Who is affected, directly and indirectly?",
      precedents: "What precedent or similar case should be examined?",
    },
  },
};

export type Copy = typeof en;
