package uk.gov.pmrv.api.workflow.request.flow.installation.permitissuance.review.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import uk.gov.pmrv.api.permit.domain.monitoringmethodologyplan.DigitizedPlan;
import uk.gov.pmrv.api.permit.domain.monitoringmethodologyplan.MonitoringMethodologyPlans;
import uk.gov.pmrv.api.permit.domain.monitoringmethodologyplan.methodtasks.MethodTask;
import uk.gov.pmrv.api.workflow.request.flow.installation.common.domain.permit.PermitReviewGroup;

class PermitReviewGroupMmpMapperTest {

    @Test
    void getPermitReviewGroupsFromMonitoringMethodologyPlans_null_plans() {
        assertThat(PermitReviewGroupMmpMapper.getPermitReviewGroupsFromMonitoringMethodologyPlans(null)).isEmpty();
    }

    @Test
    void getPermitReviewGroupsFromMonitoringMethodologyPlans_no_digitized_plan() {
        MonitoringMethodologyPlans plans = MonitoringMethodologyPlans.builder().exist(true).build();

        assertThat(PermitReviewGroupMmpMapper.getPermitReviewGroupsFromMonitoringMethodologyPlans(plans)).isEmpty();
    }

    @Test
    void getPermitReviewGroupsFromDigitizedPlan_null_plan() {
        assertThat(PermitReviewGroupMmpMapper.getPermitReviewGroupsFromDigitizedPlan(null)).isEmpty();
    }

    @Test
    void getPermitReviewGroupsFromDigitizedPlan_empty_plan() {
        assertThat(PermitReviewGroupMmpMapper.getPermitReviewGroupsFromDigitizedPlan(DigitizedPlan.builder().build()))
            .isEmpty();
    }

    @Test
    void getPermitReviewGroupsFromDigitizedPlan_partial_plan() {
        DigitizedPlan plan = DigitizedPlan.builder()
            .methodTask(MethodTask.builder().build())
            .build();

        assertThat(PermitReviewGroupMmpMapper.getPermitReviewGroupsFromDigitizedPlan(plan))
            .containsExactly(PermitReviewGroup.MMP_METHODS);
    }
}
