import { SubmitButton } from "@/components/submit-button";
import { Field, inputClass } from "@/components/ui";
import { CHECK_RESULTS } from "@/lib/constants";
import { resultLabel } from "@/lib/format";
import {
  addCheckAction,
  addPhotoAction,
  createLotAction,
  deleteCheckAction,
  deleteLotAction,
  deletePhotoAction,
  enqueueDecisionAction,
  saveChecksAction,
  updateLotAction,
  updatePhotoAction,
} from "@/server/lane-actions";

type InspectorOption = { id: string; name: string; email: string };

export function LotForm({
  returnTo,
  lot,
  inspectors,
  canAssign,
}: {
  returnTo: string;
  lot?: {
    id: string;
    code: string;
    product: string;
    sku: string;
    station: string;
    quantity: number;
    notes: string;
    inspectorId: string;
  };
  inspectors: InspectorOption[];
  canAssign: boolean;
}) {
  const action = lot ? updateLotAction : createLotAction;
  return (
    <form action={action} className="ticket grid gap-4 p-4">
      <input type="hidden" name="returnTo" value={returnTo} />
      {lot ? <input type="hidden" name="lotId" value={lot.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Lot code" hint="Example: IL-4410">
          <input className={inputClass} name="code" required defaultValue={lot?.code ?? ""} autoComplete="off" />
        </Field>
        <Field label="SKU">
          <input className={inputClass} name="sku" required defaultValue={lot?.sku ?? ""} />
        </Field>
        <Field label="Product">
          <input className={inputClass} name="product" required defaultValue={lot?.product ?? ""} />
        </Field>
        <Field label="Station">
          <input className={inputClass} name="station" required defaultValue={lot?.station ?? ""} />
        </Field>
        <Field label="Quantity">
          <input className={inputClass} name="quantity" required type="number" min={1} defaultValue={lot?.quantity ?? 1} />
        </Field>
        {canAssign ? (
          <Field label="Inspector">
            <select className={inputClass} name="inspectorId" defaultValue={lot?.inspectorId ?? inspectors[0]?.id ?? ""}>
              {inspectors.map((inspector) => (
                <option key={inspector.id} value={inspector.id}>
                  {inspector.name} ({inspector.email})
                </option>
              ))}
            </select>
          </Field>
        ) : null}
      </div>
      <Field label="Notes">
        <textarea className={inputClass} name="notes" rows={3} defaultValue={lot?.notes ?? ""} />
      </Field>
      <SubmitButton label={lot ? "Save lot" : "Open lot"} pendingLabel="Saving…" />
    </form>
  );
}

export function DeleteLotForm({ lotId, returnTo, code }: { lotId: string; returnTo: string; code: string }) {
  return (
    <form action={deleteLotAction} className="no-print">
      <input type="hidden" name="lotId" value={lotId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <SubmitButton label={`Delete ${code}`} pendingLabel="Deleting…" variant="ghost" />
    </form>
  );
}

export function CheckEditor({
  lotId,
  returnTo,
  checks,
}: {
  lotId: string;
  returnTo: string;
  checks: { id: string; name: string; result: string; required: boolean }[];
}) {
  return (
    <div className="grid gap-6">
      <form action={saveChecksAction} className="grid gap-3">
        <input type="hidden" name="lotId" value={lotId} />
        <input type="hidden" name="returnTo" value={returnTo} />
        {checks.map((check) => (
          <div key={check.id} className="ticket grid gap-3 p-3 sm:grid-cols-[1fr_8rem_auto]">
            <input type="hidden" name="checkId" value={check.id} />
            <Field label="Name">
              <input className={inputClass} name={`name_${check.id}`} required defaultValue={check.name} />
            </Field>
            <Field label="Result">
              <select className={inputClass} name={`result_${check.id}`} defaultValue={check.result}>
                {CHECK_RESULTS.map((result) => (
                  <option key={result} value={result}>
                    {resultLabel(result)}
                  </option>
                ))}
              </select>
            </Field>
            <label className="flex items-end gap-2 pb-2 text-sm">
              <input type="checkbox" name={`required_${check.id}`} value="yes" defaultChecked={check.required} />
              Required
            </label>
          </div>
        ))}
        {checks.length > 0 ? <SubmitButton label="Save checklist" /> : null}
      </form>
      <form action={addCheckAction} className="ticket grid gap-3 p-4 sm:grid-cols-[1fr_8rem_auto_auto]">
        <input type="hidden" name="lotId" value={lotId} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <Field label="Add a check">
          <input className={inputClass} name="name" required placeholder="Date code legible" />
        </Field>
        <Field label="Result">
          <select className={inputClass} name="result" defaultValue="na">
            {CHECK_RESULTS.map((result) => (
              <option key={result} value={result}>
                {resultLabel(result)}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex items-end gap-2 pb-2 text-sm">
          <input type="checkbox" name="required" value="yes" defaultChecked />
          Required
        </label>
        <div className="flex items-end">
          <SubmitButton label="Add" pendingLabel="Adding…" variant="black" />
        </div>
      </form>
      <div className="flex flex-wrap gap-2">
        {checks.map((check) => (
          <form key={check.id} action={deleteCheckAction}>
            <input type="hidden" name="checkId" value={check.id} />
            <input type="hidden" name="returnTo" value={returnTo} />
            <SubmitButton label={`Remove ${check.name}`} pendingLabel="Removing…" variant="ghost" />
          </form>
        ))}
      </div>
    </div>
  );
}

export function PhotoEditor({
  lotId,
  returnTo,
  photos,
}: {
  lotId: string;
  returnTo: string;
  photos: { id: string; filename: string; width: number; height: number; note: string }[];
}) {
  return (
    <div className="grid gap-4">
      {photos.map((photo) => (
        <form key={photo.id} action={updatePhotoAction} className="ticket grid gap-3 p-4">
          <input type="hidden" name="photoId" value={photo.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Filename" hint="From the file properties. No folder path.">
              <input className={inputClass} name="filename" required defaultValue={photo.filename} />
            </Field>
            <Field label="Width px">
              <input className={inputClass} name="width" type="number" min={1} required defaultValue={photo.width} />
            </Field>
            <Field label="Height px">
              <input className={inputClass} name="height" type="number" min={1} required defaultValue={photo.height} />
            </Field>
          </div>
          <Field label="Note">
            <input className={inputClass} name="note" defaultValue={photo.note} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <SubmitButton label="Update photo record" />
          </div>
        </form>
      ))}
      {photos.map((photo) => (
        <form key={`del-${photo.id}`} action={deletePhotoAction}>
          <input type="hidden" name="photoId" value={photo.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <SubmitButton label={`Remove ${photo.filename}`} variant="ghost" />
        </form>
      ))}
      <form action={addPhotoAction} className="ticket grid gap-3 p-4">
        <input type="hidden" name="lotId" value={lotId} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <h3 className="font-display text-2xl uppercase">File a photo record</h3>
        <p className="text-sm text-muted">
          Type the filename, width, and height. The lane compares the shorter side to 800 pixels. It does not open the image.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Filename">
            <input className={inputClass} name="filename" required placeholder="label-face.jpg" />
          </Field>
          <Field label="Width px">
            <input className={inputClass} name="width" type="number" min={1} required />
          </Field>
          <Field label="Height px">
            <input className={inputClass} name="height" type="number" min={1} required />
          </Field>
        </div>
        <Field label="Note">
          <input className={inputClass} name="note" placeholder="Where the inspector read the pixel size" />
        </Field>
        <SubmitButton label="Add photo record" />
      </form>
    </div>
  );
}

export function DecideForm({ lotId, returnTo }: { lotId: string; returnTo: string }) {
  return (
    <form action={enqueueDecisionAction} className="no-print">
      <input type="hidden" name="lotId" value={lotId} />
      <input type="hidden" name="returnTo" value={returnTo} />
      <SubmitButton label="Queue LOT_DECIDE" pendingLabel="Queuing…" />
    </form>
  );
}
