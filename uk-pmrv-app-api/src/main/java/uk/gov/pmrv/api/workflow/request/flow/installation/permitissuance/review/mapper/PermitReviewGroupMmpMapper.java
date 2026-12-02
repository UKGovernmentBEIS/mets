package uk.gov.pmrv.api.workflow.request.flow.installation.permitissuance.review.mapper;

import com.google.common.collect.ImmutableMap;
import java.util.Collections;
import lombok.experimental.UtilityClass;
import org.springframework.util.ObjectUtils;
import uk.gov.pmrv.api.permit.domain.monitoringmethodologyplan.DigitizedPlan;
import uk.gov.pmrv.api.permit.domain.monitoringmethodologyplan.MonitoringMethodologyPlans;
import uk.gov.pmrv.api.workflow.request.flow.installation.common.domain.permit.PermitReviewGroup;

import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@UtilityClass
public class PermitReviewGroupMmpMapper {

    private static final ImmutableMap<PermitReviewGroup, Function<DigitizedPlan, Object>> MAP =
        ImmutableMap.<PermitReviewGroup, Function<DigitizedPlan, Object>>builder()
            .put(PermitReviewGroup.MMP_INSTALLATION_DESCRIPTION, DigitizedPlan::getInstallationDescription)
            .put(PermitReviewGroup.MMP_SUB_INSTALLATION, DigitizedPlan::getSubInstallations)
            .put(PermitReviewGroup.MMP_METHODS, DigitizedPlan::getMethodTask)
            .put(PermitReviewGroup.MMP_PROCEDURES, DigitizedPlan::getProcedures)
            .put(PermitReviewGroup.MMP_ENERGY_FLOWS, DigitizedPlan::getEnergyFlows)
            .build();

    public static Set<PermitReviewGroup> getPermitReviewGroupsFromDigitizedPlan(final DigitizedPlan digitizedPlan) {
        if (digitizedPlan == null) {
            return Set.of();
        }
        return MAP.entrySet().stream()
            .filter(entry -> !ObjectUtils.isEmpty(entry.getValue().apply(digitizedPlan)))
            .map(Map.Entry::getKey)
            .collect(Collectors.toSet());
    }

    public static Set<PermitReviewGroup> getPermitReviewGroupsFromMonitoringMethodologyPlans(
        MonitoringMethodologyPlans plans) {
        return plans == null
            ? Collections.emptySet()
            : getPermitReviewGroupsFromDigitizedPlan(plans.getDigitizedPlan());
    }

}
