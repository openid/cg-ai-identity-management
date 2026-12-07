window.INTEROP_RESULTS = {
  "as_of": "2026-12-01T23:59:59-08:00",
  "as_of_label": "Results as of the December 1, 2026 cutoff.",
  "source_matrix": "https://docs.google.com/document/d/1DBovhmcXPgfFr5crYtqgKj9azCAeZhJUxA3aBorzVI8",
  "flows": [
    {
      "id": "oauth",
      "label": "OAuth",
      "subtitle": "Token-based access",
      "qualifies": "An implementation qualifies for OAuth when a complete authorization-code flow with an independent counterpart produced a token that was accepted by the MCP server, with both parties' logs filed."
    },
    {
      "id": "cimd",
      "label": "CIMD",
      "subtitle": "Client ID Metadata Documents",
      "qualifies": "An implementation qualifies for CIMD when it completed an OAuth flow in which the client was identified by a Client ID Metadata Document fetched and verified by an independent counterpart."
    },
    {
      "id": "ema",
      "label": "EMA",
      "subtitle": "Enterprise-Managed Authorization (ID-JAG)",
      "qualifies": "An implementation qualifies for EMA when an identity assertion from an enterprise identity provider was exchanged for an ID-JAG and then for an access token accepted by the MCP server, with an independent counterpart."
    }
  ],
  "categories": [
    {
      "id": "gateway",
      "label": "MCP gateways",
      "singular": "MCP gateway",
      "matrix_column": "MCP Gateway",
      "flows": [
        "oauth",
        "cimd",
        "ema"
      ]
    },
    {
      "id": "client",
      "label": "AI agents / MCP clients",
      "singular": "AI agent / MCP client",
      "matrix_column": "MCP Client",
      "flows": [
        "oauth",
        "cimd",
        "ema"
      ]
    },
    {
      "id": "server",
      "label": "MCP servers",
      "singular": "MCP server",
      "matrix_column": "MCP Server",
      "flows": [
        "oauth"
      ]
    },
    {
      "id": "as",
      "label": "Authorization servers",
      "singular": "Authorization server",
      "matrix_column": "Resource OAuth AS",
      "flows": [
        "cimd",
        "ema"
      ]
    },
    {
      "id": "idp",
      "label": "Identity providers",
      "singular": "Identity provider",
      "matrix_column": "OP / IdP",
      "flows": [
        "ema"
      ]
    }
  ],
  "organizations": [
    {
      "id": "11ai",
      "name": "11 AI Blockchain Developments",
      "short_name": "11 AI Blockchain",
      "implementation": "",
      "logo": "11ai.png",
      "logs_folder": "https://drive.google.com/drive/folders/1xefQ2xpb74CAroICSKhURwGbckGB5547",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "client": [
          "oauth",
          "cimd",
          "ema"
        ],
        "server": [
          "oauth"
        ],
        "as": [
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "anthropic",
      "name": "Anthropic",
      "short_name": "Anthropic",
      "implementation": "",
      "logo": "anthropic.png",
      "logs_folder": "https://drive.google.com/drive/folders/10F4Zno3ELQhLYmoQeXvsuM6WfhyuLNUd",
      "results": {
        "client": [
          "ema"
        ]
      }
    },
    {
      "id": "aws",
      "name": "AWS",
      "short_name": "AWS",
      "implementation": "",
      "logo": "aws.png",
      "logs_folder": "https://drive.google.com/drive/folders/1Cl6W4WqHoja8qL0jDoZaAMAH8CsR_aVB",
      "results": {
        "client": [
          "oauth",
          "cimd",
          "ema"
        ],
        "server": [
          "oauth"
        ],
        "as": [
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "bravura",
      "name": "Bravura Security",
      "short_name": "Bravura Security",
      "implementation": "",
      "logo": "bravura.png",
      "logs_folder": "https://drive.google.com/drive/folders/1ulIbBIzY46xixuZh3AN8OVnS-Zced3yN",
      "results": {
        "server": [
          "oauth"
        ]
      }
    },
    {
      "id": "cayosoft",
      "name": "Cayosoft",
      "short_name": "Cayosoft",
      "implementation": "",
      "logo": "cayosoft.svg",
      "logs_folder": "https://drive.google.com/drive/folders/1DrerCkqWrRGpYhpwer_L6Zkw-uRp6Na_",
      "results": {
        "server": [
          "oauth"
        ]
      }
    },
    {
      "id": "choreo",
      "name": "Choreo Labs",
      "short_name": "Choreo Labs",
      "implementation": "",
      "logo": "choreo.svg",
      "logs_folder": "https://drive.google.com/drive/folders/1dYkmrDF0rSvPGVs9NOBxFc5MSnpiX03P",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "client": [
          "oauth",
          "cimd",
          "ema"
        ],
        "as": [
          "cimd",
          "ema"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "cksaas",
      "name": "CKSAaS",
      "short_name": "CKSAaS",
      "implementation": "",
      "logo": "",
      "logs_folder": "https://drive.google.com/drive/folders/1_aBwzD5YO_Vu7ZPzM8jMjYGng5Zpma_l",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "client": [
          "oauth",
          "cimd",
          "ema"
        ],
        "server": [
          "oauth"
        ],
        "as": [
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "crowdstrike",
      "name": "CrowdStrike",
      "short_name": "CrowdStrike",
      "implementation": "",
      "logo": "crowdstrike.png",
      "logs_folder": "https://drive.google.com/drive/folders/1FqF5ka5XK7OUM3RsFN0CB7kEpoY36oGv",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "curity",
      "name": "Curity",
      "short_name": "Curity",
      "implementation": "",
      "logo": "curity.png",
      "logs_folder": "https://drive.google.com/drive/folders/1oH9u3Vden90JI9FvRgi3WVhpHr7MVOXn",
      "results": {
        "as": [
          "cimd",
          "ema"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "cyera",
      "name": "Cyera",
      "short_name": "Cyera",
      "implementation": "",
      "logo": "cyera.png",
      "logs_folder": "https://drive.google.com/drive/folders/1j2aZVJ4kvfweq65gGoGEW_X6C_HrKZho",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "as": [
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "datawiza",
      "name": "Datawiza",
      "short_name": "Datawiza",
      "implementation": "",
      "logo": "datawiza.png",
      "logs_folder": "https://drive.google.com/drive/folders/10UV6aJerljiY3TAUjcRoi8OYyrpff1S0",
      "results": {
        "gateway": [
          "oauth",
          "cimd"
        ]
      }
    },
    {
      "id": "descope",
      "name": "Descope",
      "short_name": "Descope",
      "implementation": "",
      "logo": "descope.png",
      "logs_folder": "https://drive.google.com/drive/folders/15Jd_FJHSu_dpQfZTbLMDgXsQJZem0uGM",
      "results": {
        "as": [
          "cimd",
          "ema"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "ferentin",
      "name": "Ferentin",
      "short_name": "Ferentin",
      "implementation": "",
      "logo": "ferentin.png",
      "logs_folder": "https://drive.google.com/drive/folders/14bP_y0gmeHNPykG6arV6J4thVmb0h4p5",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "as": [
          "cimd",
          "ema"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "geobeyond",
      "name": "Geobeyond",
      "short_name": "Geobeyond",
      "implementation": "",
      "logo": "geobeyond.png",
      "logs_folder": "https://drive.google.com/drive/folders/1YqySCxc2g4qM28PuoN1W6sE40vf6mAse",
      "results": {
        "server": [
          "oauth"
        ],
        "as": [
          "cimd"
        ]
      }
    },
    {
      "id": "gluu",
      "name": "Gluu",
      "short_name": "Gluu",
      "implementation": "",
      "logo": "gluu.png",
      "logs_folder": "https://drive.google.com/drive/folders/1tFGlzyrFPrqQppWdR-bGXfjqs1rAEkMC",
      "results": {
        "as": [
          "cimd",
          "ema"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "hbx",
      "name": "HBX Labs",
      "short_name": "HBX Labs",
      "implementation": "",
      "logo": "hbx.png",
      "logs_folder": "https://drive.google.com/drive/folders/1OJUL0miquQ9dWnXhz_Oi9CPYMVpBUxLP",
      "results": {
        "as": [
          "cimd",
          "ema"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "helisoft",
      "name": "Helisoft",
      "short_name": "Helisoft",
      "implementation": "",
      "logo": "helisoft.svg",
      "logs_folder": "https://drive.google.com/drive/folders/19-LMuG6d7ulajoaA2hoSWIsUElUg1H4p",
      "results": {
        "server": [
          "oauth"
        ]
      }
    },
    {
      "id": "highflame",
      "name": "Highflame",
      "short_name": "Highflame",
      "implementation": "",
      "logo": "highflame.png",
      "logs_folder": "https://drive.google.com/drive/folders/1HKt8p_bTfcMdatuQ_xY6mJSFnxatfZWb",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "as": [
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "james-he",
      "name": "James Siyuan He",
      "short_name": "James Siyuan He",
      "implementation": "",
      "logo": "",
      "logs_folder": "https://drive.google.com/drive/folders/1409b-8MMkQGFHoMUe6nk6VPFz-QdZzFx",
      "results": {
        "gateway": [
          "oauth",
          "cimd"
        ]
      }
    },
    {
      "id": "jumpcloud",
      "name": "JumpCloud",
      "short_name": "JumpCloud",
      "implementation": "",
      "logo": "jumpcloud.svg",
      "logs_folder": "https://drive.google.com/drive/folders/1FJWEnrSxgIFupHmWF7L6QB2Ayn3M9YMh",
      "results": {
        "gateway": [
          "oauth"
        ]
      }
    },
    {
      "id": "lumoin",
      "name": "Lumoin",
      "short_name": "Lumoin",
      "implementation": "",
      "logo": "lumoin.svg",
      "logs_folder": "https://drive.google.com/drive/folders/1oVnGdFilYiHKqLODc2-cRoD8kNIVM1vZ",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "client": [
          "oauth",
          "cimd",
          "ema"
        ],
        "server": [
          "oauth"
        ],
        "as": [
          "cimd",
          "ema"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "nxtlinq",
      "name": "Nxtlinq",
      "short_name": "Nxtlinq",
      "implementation": "",
      "logo": "nxtlinq.png",
      "logs_folder": "https://drive.google.com/drive/folders/1dUCIsP8sLuspMCRDuCOeJu0qz-8lCqqL",
      "results": {
        "gateway": [
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "okta",
      "name": "Okta",
      "short_name": "Okta",
      "implementation": "",
      "logo": "okta.png",
      "logs_folder": "https://drive.google.com/drive/folders/1OfA3u4mXR_J40xZiQmWtdEVQFRDub4Q2",
      "results": {
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "okta-auth0",
      "name": "Okta (Auth0)",
      "short_name": "Okta (Auth0)",
      "implementation": "",
      "logo": "okta-auth0.png",
      "logs_folder": "https://drive.google.com/drive/folders/1kxK-ulg5S0VE6I3W5dXAMdtQNDmWaert",
      "results": {
        "as": [
          "ema"
        ]
      }
    },
    {
      "id": "omada",
      "name": "Omada",
      "short_name": "Omada",
      "implementation": "",
      "logo": "omada.svg",
      "logs_folder": "https://drive.google.com/drive/folders/1sDKM5HDDp-Zfr27DRCDJ9G7UfEy2qYDW",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "as": [
          "cimd"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "openai",
      "name": "OpenAI",
      "short_name": "OpenAI",
      "implementation": "",
      "logo": "openai.png",
      "logs_folder": "https://drive.google.com/drive/folders/13NWjCxhrp26OtzOlZavzC6A2ISJP3HFN",
      "results": {
        "client": [
          "oauth",
          "cimd"
        ]
      }
    },
    {
      "id": "plainid",
      "name": "PlainID",
      "short_name": "PlainID",
      "implementation": "",
      "logo": "plainid.png",
      "logs_folder": "https://drive.google.com/drive/folders/1z1TaVCywWb_rwTrTkt9xfWPFD9mqw5bv",
      "results": {
        "as": [
          "cimd",
          "ema"
        ]
      }
    },
    {
      "id": "sailpoint",
      "name": "SailPoint",
      "short_name": "SailPoint",
      "implementation": "",
      "logo": "sailpoint.svg",
      "logs_folder": "https://drive.google.com/drive/folders/1kq3DFJbD63rblkDWudJ_sshIcQU4Es4B",
      "results": {
        "gateway": [
          "oauth"
        ]
      }
    },
    {
      "id": "saviynt",
      "name": "Saviynt",
      "short_name": "Saviynt",
      "implementation": "",
      "logo": "saviynt.png",
      "logs_folder": "https://drive.google.com/drive/folders/1HV4vXjoskI5shORErPALpatyzxW0V6Lv",
      "results": {
        "gateway": [
          "oauth"
        ]
      }
    },
    {
      "id": "secureauth",
      "name": "SecureAuth",
      "short_name": "SecureAuth",
      "implementation": "",
      "logo": "secureauth.png",
      "logs_folder": "https://drive.google.com/drive/folders/1pp9yFv59LIqRqbsbnIr9qMFZnsDbF2H1",
      "results": {
        "gateway": [
          "oauth",
          "cimd"
        ],
        "as": [
          "cimd"
        ],
        "idp": [
          "ema"
        ]
      }
    },
    {
      "id": "solo",
      "name": "Solo.io",
      "short_name": "Solo.io",
      "implementation": "",
      "logo": "solo.png",
      "logs_folder": "https://drive.google.com/drive/folders/1EY_mQ9QzZXzScdUijaudhWoIA_Z7HQWd",
      "results": {
        "gateway": [
          "oauth",
          "cimd",
          "ema"
        ],
        "server": [
          "oauth"
        ]
      }
    },
    {
      "id": "will-adams",
      "name": "Will Adams",
      "short_name": "Will Adams",
      "implementation": "",
      "logo": "",
      "logs_folder": "https://drive.google.com/drive/folders/1KqDxdIe_nC_4oXWyYlWmx0GYvBMRxeq8",
      "results": {
        "client": [
          "oauth",
          "cimd"
        ]
      }
    }
  ],
  "grid": [
    {
      "category": "gateway",
      "cells": {
        "oauth": [
          "11ai",
          "choreo",
          "cksaas",
          "crowdstrike",
          "cyera",
          "datawiza",
          "ferentin",
          "highflame",
          "james-he",
          "jumpcloud",
          "lumoin",
          "omada",
          "sailpoint",
          "saviynt",
          "secureauth",
          "solo"
        ],
        "cimd": [
          "11ai",
          "choreo",
          "cksaas",
          "crowdstrike",
          "cyera",
          "datawiza",
          "ferentin",
          "highflame",
          "james-he",
          "lumoin",
          "nxtlinq",
          "omada",
          "secureauth",
          "solo"
        ],
        "ema": [
          "11ai",
          "choreo",
          "cksaas",
          "crowdstrike",
          "cyera",
          "ferentin",
          "highflame",
          "lumoin",
          "nxtlinq",
          "omada",
          "solo"
        ]
      },
      "all_flows": [
        "11ai",
        "choreo",
        "cksaas",
        "crowdstrike",
        "cyera",
        "ferentin",
        "highflame",
        "lumoin",
        "omada",
        "solo"
      ],
      "single_flow": null
    },
    {
      "category": "client",
      "cells": {
        "oauth": [
          "11ai",
          "aws",
          "choreo",
          "cksaas",
          "lumoin",
          "openai",
          "will-adams"
        ],
        "cimd": [
          "11ai",
          "aws",
          "choreo",
          "cksaas",
          "lumoin",
          "openai",
          "will-adams"
        ],
        "ema": [
          "11ai",
          "anthropic",
          "aws",
          "choreo",
          "cksaas",
          "lumoin"
        ]
      },
      "all_flows": [
        "11ai",
        "aws",
        "choreo",
        "cksaas",
        "lumoin"
      ],
      "single_flow": null
    },
    {
      "category": "server",
      "cells": {
        "oauth": [
          "11ai",
          "aws",
          "bravura",
          "cayosoft",
          "cksaas",
          "geobeyond",
          "helisoft",
          "lumoin",
          "solo"
        ],
        "cimd": null,
        "ema": null
      },
      "all_flows": [
        "11ai",
        "aws",
        "bravura",
        "cayosoft",
        "cksaas",
        "geobeyond",
        "helisoft",
        "lumoin",
        "solo"
      ],
      "single_flow": "oauth"
    },
    {
      "category": "as",
      "cells": {
        "oauth": null,
        "cimd": [
          "11ai",
          "aws",
          "choreo",
          "cksaas",
          "curity",
          "cyera",
          "descope",
          "ferentin",
          "geobeyond",
          "gluu",
          "hbx",
          "highflame",
          "lumoin",
          "omada",
          "plainid",
          "secureauth"
        ],
        "ema": [
          "11ai",
          "aws",
          "choreo",
          "cksaas",
          "curity",
          "cyera",
          "descope",
          "ferentin",
          "gluu",
          "hbx",
          "highflame",
          "lumoin",
          "okta-auth0",
          "plainid"
        ]
      },
      "all_flows": [
        "11ai",
        "aws",
        "choreo",
        "cksaas",
        "curity",
        "cyera",
        "descope",
        "ferentin",
        "gluu",
        "hbx",
        "highflame",
        "lumoin",
        "plainid"
      ],
      "single_flow": null
    },
    {
      "category": "idp",
      "cells": {
        "oauth": null,
        "cimd": null,
        "ema": [
          "choreo",
          "curity",
          "descope",
          "ferentin",
          "gluu",
          "hbx",
          "lumoin",
          "okta",
          "omada",
          "secureauth"
        ]
      },
      "all_flows": [
        "choreo",
        "curity",
        "descope",
        "ferentin",
        "gluu",
        "hbx",
        "lumoin",
        "okta",
        "omada",
        "secureauth"
      ],
      "single_flow": "ema"
    }
  ],
  "evidence": {}
};
