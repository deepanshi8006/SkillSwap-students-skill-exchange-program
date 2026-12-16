package com.skillswap.entity;

/**
 * Every allowed change to a request, written as a RULE TABLE:
 * the status it must be in, the status it becomes, who may do it, and the error messages.
 * SwapService applies these rules; nothing else may change a request's status.
 *
 *   PENDING  --accept (receiver)-->  ACCEPTED
 *   PENDING  --reject (receiver)-->  REJECTED
 *   PENDING  --cancel (requester)--> CANCELLED
 *   ACCEPTED --complete (either)-->  COMPLETED
 */
public enum SwapAction {

    ACCEPT(SwapStatus.PENDING, SwapStatus.ACCEPTED, Actor.RECEIVER,
            "Only the student who received this request can accept it.",
            "Only pending requests can be accepted."),

    REJECT(SwapStatus.PENDING, SwapStatus.REJECTED, Actor.RECEIVER,
            "Only the student who received this request can decline it.",
            "Only pending requests can be declined."),

    CANCEL(SwapStatus.PENDING, SwapStatus.CANCELLED, Actor.REQUESTER,
            "Only the student who sent this request can cancel it.",
            "Only pending requests can be cancelled."),

    COMPLETE(SwapStatus.ACCEPTED, SwapStatus.COMPLETED, Actor.EITHER,
            "Only the two students in this swap can complete it.",
            "Only accepted swaps can be marked as completed.");

    /** Who is allowed to perform an action. */
    public enum Actor {
        REQUESTER,
        RECEIVER,
        EITHER
    }

    private final SwapStatus requiredStatus;
    private final SwapStatus resultingStatus;
    private final Actor allowedActor;
    private final String deniedMessage;
    private final String wrongStatusMessage;

    SwapAction(SwapStatus requiredStatus, SwapStatus resultingStatus, Actor allowedActor,
               String deniedMessage, String wrongStatusMessage) {
        this.requiredStatus = requiredStatus;
        this.resultingStatus = resultingStatus;
        this.allowedActor = allowedActor;
        this.deniedMessage = deniedMessage;
        this.wrongStatusMessage = wrongStatusMessage;
    }

    public boolean isAllowedFor(boolean isRequester, boolean isReceiver) {
        return switch (allowedActor) {
            case REQUESTER -> isRequester;
            case RECEIVER -> isReceiver;
            case EITHER -> isRequester || isReceiver;
        };
    }

    public SwapStatus getRequiredStatus() { return requiredStatus; }
    public SwapStatus getResultingStatus() { return resultingStatus; }
    public String getDeniedMessage() { return deniedMessage; }
    public String getWrongStatusMessage() { return wrongStatusMessage; }
}
