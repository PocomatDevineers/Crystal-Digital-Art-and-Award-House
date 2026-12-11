import { deleteOne, getAll } from "../../utils/crud.js";
import { deleteContact } from "../../utils/mailer.js";
import { isTestAddress } from "../../utils/notifications.js";
import { SubscriberModel } from "./model.js";

// Read and delete only — deliberately no create/update. Subscribers arrive
// through POST /api/subscribers and change status by clicking the link in their
// own email. An admin-create endpoint would let anyone with a token put an
// address on the list that never opted in, and an admin-update endpoint would
// hand out a second, quieter way around the confirmation.
export const getSubscribers = getAll(SubscriberModel);

// A delete is a hard delete, so it must reach the provider too: otherwise the
// row disappears from the dashboard while Resend keeps mailing the address.
// Fire-and-forget inside deleteContact, so a provider hiccup never fails the
// delete itself.
export const deleteSubscriber = deleteOne(SubscriberModel, {
  afterDelete: async (doc) => {
    if (!isTestAddress(doc.email)) await deleteContact(doc.email);
  },
});
