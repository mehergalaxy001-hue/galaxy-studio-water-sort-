with open("src/components/Bottle.tsx", "r") as f:
    text = f.read()

import re
match = re.search(r'\{/\* Subtle bubbles rising up in the target bottle \*/\}(.*?)\{/\* Integrated Premium Glowing Glass Effect \*/\}', text, re.DOTALL)
if match:
    replacement = """{/* Subtle bubbles rising up in the target bottle */}
              <g opacity="0.7">
                <circle cx="45" cy={surfaceY + 30} r="2.5" fill="#FFFFFF">
                  <animate attributeName="cy" values={`${surfaceY + 40};${surfaceY}`} dur="0.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;0.7;0" dur="0.8s" repeatCount="indefinite" />
                </circle>
                <circle cx="55" cy={surfaceY + 20} r="3.5" fill="#FFFFFF">
                  <animate attributeName="cy" values={`${surfaceY + 30};${surfaceY}`} dur="1s" repeatCount="indefinite" begin="0.4s" />
                  <animate attributeName="opacity" values="0;0.7;0" dur="1s" repeatCount="indefinite" begin="0.4s" />
                </circle>
              </g>
            </>
          )}
          {/* Integrated Premium Glowing Glass Effect */}"""
    text = text[:match.start()] + replacement + text[match.end():]

with open("src/components/Bottle.tsx", "w") as f:
    f.write(text)
