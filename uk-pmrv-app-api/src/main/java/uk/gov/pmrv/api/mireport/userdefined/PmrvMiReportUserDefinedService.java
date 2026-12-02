package uk.gov.pmrv.api.mireport.userdefined;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import uk.gov.netz.api.authorization.core.domain.AppUser;
import uk.gov.netz.api.authorization.rules.domain.Scope;
import uk.gov.netz.api.authorization.rules.services.resource.CompAuthAuthorizationResourceService;
import uk.gov.netz.api.common.exception.BusinessException;
import uk.gov.netz.api.common.exception.ErrorCode;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedDTO;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedEntity;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedMapper;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedRepository;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedResult;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedResults;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedService;
import uk.gov.netz.api.mireport.userdefined.MiReportUserDefinedUpdateDTO;
import uk.gov.netz.api.mireport.userdefined.QuerySearchUtils;
import uk.gov.netz.api.mireport.userdefined.custom.CustomMiReportQuery;
import uk.gov.netz.api.mireport.userdefined.favourite.MiReportUserDefinedFavouriteService;
import uk.gov.pmrv.api.common.domain.enumeration.AccountType;

@Log4j2
@Service
@RequiredArgsConstructor
public class PmrvMiReportUserDefinedService {

    private static final String LOG_PREFIX = "[MI-REPORT-USER-DEFINED]";

    private final MiReportUserDefinedService miReportUserDefinedService;
    private final MiReportUserDefinedRepository miReportUserDefinedRepository;
    private final MiReportUserDefinedMapper miReportUserDefinedMapper;
    private final PmrvMiReportUserDefinedAccountTypeRepository pmrvMiReportUserDefinedAccountTypeRepository;
    private final PmrvMiReportUserDefinedRepository pmrvMiReportUserDefinedRepository;
    private final CompAuthAuthorizationResourceService compAuthAuthorizationResourceService;
    private final MiReportUserDefinedFavouriteService miReportUserDefinedFavouriteService;


    public MiReportUserDefinedResult generateCustomReport(AppUser appUser, Long id, CustomMiReportQuery customQuery) {
        log.info("{} User '{}' of CA '{}' executes custom MI report with id '{}' and query: {}",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), id, sanitize(customQuery.getSqlQuery()));
        return miReportUserDefinedService.generateCustomReport(appUser.getCompetentAuthority(), customQuery);
    }

    public MiReportUserDefinedResult previewCustomReport(AppUser appUser, Long id, CustomMiReportQuery customQuery) {
        log.info("{} User '{}' of CA '{}' previews custom MI report with id '{}' and query: {}",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), id, sanitize(customQuery.getSqlQuery()));
        return miReportUserDefinedService.previewCustomReport(appUser.getCompetentAuthority(), customQuery);
    }

    public MiReportUserDefinedDTO findById(AppUser appUser, Long id) {
        MiReportUserDefinedDTO miReportUserDefinedDTO = miReportUserDefinedService.findById(appUser, id);

        log.info("{} User '{}' of CA '{}' retrieved custom MI report '{}' with id '{}'",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), miReportUserDefinedDTO.getReportName(), id);

        return miReportUserDefinedDTO;
    }

    @Transactional
    public void create(AppUser appUser, AccountType type,
                       MiReportUserDefinedDTO miReportUserDefinedDTO) {

        miReportUserDefinedService.create(appUser, miReportUserDefinedDTO);

        Long id = miReportUserDefinedRepository
                .findIdByReportName(miReportUserDefinedDTO.getReportName())
                .orElseThrow(() -> new BusinessException(ErrorCode.RESOURCE_NOT_FOUND));

        pmrvMiReportUserDefinedAccountTypeRepository.save(MiReportUserDefinedAccountType.builder().miReportId(id).accountType(type).build());

        log.info("{} User '{}' of CA '{}' created user defined MI report '{}' with id '{}' for account type '{}'",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), miReportUserDefinedDTO.getReportName(), id, type);
    }

    public void update(Long id, AppUser appUser, MiReportUserDefinedUpdateDTO miReportUserDefinedUpdateDTO) {
        miReportUserDefinedService.update(id, appUser, miReportUserDefinedUpdateDTO);

        log.info("{} User '{}' of CA '{}' updated user defined MI report with id '{}'",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), id);
    }

    public void delete(Long id, AppUser appUser) {
        miReportUserDefinedService.delete(id);

        log.info("{} User '{}' of CA '{}' deleted user defined MI report with id '{}'",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), id);
    }

    public void addFavourite(AppUser appUser, Long miReportId) {
        miReportUserDefinedFavouriteService.addFavourite(appUser, miReportId);

        log.info("{} User '{}' of CA '{}' added custom MI report with id '{}' to favourites",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), miReportId);
    }

    public void removeFavourite(AppUser appUser, Long miReportId) {
        miReportUserDefinedFavouriteService.removeFavourite(appUser, miReportId);

        log.info("{} User '{}' of CA '{}' removed custom MI report with id '{}' from favourites",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), miReportId);
    }

    @Transactional(readOnly = true)
    public MiReportUserDefinedResults findAll(AppUser appUser, AccountType accountType,
                                                  int page, int size, Long categoryId, String term, boolean favourites) {
        Page<MiReportUserDefinedEntity> result = pmrvMiReportUserDefinedRepository.findAllByAccountTypeAndFilters(
                accountType, categoryId, QuerySearchUtils.toSearchPattern(term),
                favourites ? appUser.getUserId() : null,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "lastUpdatedOn")));

        log.debug("{} User '{}' of CA '{}' retrieved custom MI reports [accountType: {}, categoryId: {}, term: {}, " +
                        "favourites: {}, page: {}, size: {}]. Total results: {}, returned: {}",
                LOG_PREFIX, appUser.getUserId(), appUser.getCompetentAuthority(), accountType, categoryId, term,
                favourites, page, size, result.getTotalElements(), result.getNumberOfElements());


        return result.isEmpty()
                ? MiReportUserDefinedResults.emptyMiReportUserDefinedResults()
                : MiReportUserDefinedResults.builder()
                .queries(result.getContent().stream()
                        .map(miReportUserDefinedMapper::toMiReportUserDefinedInfoDTO)
                        .toList())
                .total(result.getTotalElements())
                .build();
    }

    public boolean canManageCustomReports(AppUser appUser) {
        return compAuthAuthorizationResourceService
                .hasUserScopeToCompAuth(appUser, Scope.MANAGE_MI_REPORT_USER_DEFINED);
    }

    private String sanitize(String value) {
        return value == null ? null : value.replaceAll("\\s+", " ").trim();
    }

}
