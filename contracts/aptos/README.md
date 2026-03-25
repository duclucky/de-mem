# Aptos anchor contract

The TypeScript adapter in `src/stores/aptos-anchor-store.ts` expects a Move entry function shaped like this:

```move
entry fun anchor_receipt(account: &signer, agent_id: String, memory_id: String, receipt_hash: String)
```

A practical first contract should:

- emit an event for each anchored receipt
- store a simple counter
- optionally store the latest receipt hash per agent
- avoid storing full memory payloads on chain

Recommended event payload:

- `agent_id`
- `memory_id`
- `receipt_hash`
- `anchored_at`
- `owner`

Once deployed, set:

```env
ANCHOR_DRIVER=aptos
APTOS_MODULE_FUNCTION=0xYOUR_MODULE::demem_anchor::anchor_receipt
```
