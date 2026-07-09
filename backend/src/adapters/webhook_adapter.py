from src.adapters.base import BaseAdapter

class WebhookAdapter(BaseAdapter):
    """
    Webhook adapter. It is passive and waits for inbound webhook callbacks.
    """
    def execute(self, runspec_snapshot: dict, target_snapshot: dict) -> dict:
        raise NotImplementedError(
            "Webhook adapter is passive and should be triggered via inbound webhook callbacks."
        )
