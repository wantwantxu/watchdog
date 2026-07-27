package com.watchdog.common.probe;

import com.watchdog.common.model.ProbeResult;
import com.watchdog.common.model.ProbeTargetDef;

/**
 * Probe executor for a specific monitor type.
 */
public interface ProbeExecutor {
    String type();

    ProbeResult probe(ProbeTargetDef target);
}
