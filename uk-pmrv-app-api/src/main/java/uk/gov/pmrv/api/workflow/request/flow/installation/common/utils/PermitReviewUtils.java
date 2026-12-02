package uk.gov.pmrv.api.workflow.request.flow.installation.common.utils;

import java.util.Collections;
import java.util.Optional;
import lombok.experimental.UtilityClass;
import uk.gov.pmrv.api.permit.domain.Permit;
import uk.gov.pmrv.api.permit.domain.monitoringmethodologyplan.MonitoringMethodologyPlans;
import uk.gov.pmrv.api.workflow.request.flow.installation.common.domain.permit.PermitReviewGroup;
import uk.gov.pmrv.api.workflow.request.flow.installation.permitissuance.review.mapper.PermitReviewGroupMmpMapper;
import uk.gov.pmrv.api.workflow.request.flow.installation.permitissuance.review.mapper.PermitReviewGroupMonitoringApproachMapper;

import java.util.Collection;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@UtilityClass
public class PermitReviewUtils {

	public Set<PermitReviewGroup> getPermitReviewGroups(Permit permit){
		final Set<PermitReviewGroup> permitMonitoringReviewGroups = permit.getMonitoringApproaches().getMonitoringApproaches()
				.keySet().stream()
				.map(PermitReviewGroupMonitoringApproachMapper::getPermitReviewGroupFromMonitoringApproach)
				.collect(Collectors.toSet());

		final Set<PermitReviewGroup> mmpReviewGroups =
			PermitReviewGroupMmpMapper.getPermitReviewGroupsFromMonitoringMethodologyPlans(permit.getMonitoringMethodologyPlans());

		return Stream.of(
        		PermitReviewGroup.getStandardReviewGroups(),
				mmpReviewGroups,
        		permitMonitoringReviewGroups)
                .flatMap(Collection::stream)
                .collect(Collectors.toSet());
	}
}
