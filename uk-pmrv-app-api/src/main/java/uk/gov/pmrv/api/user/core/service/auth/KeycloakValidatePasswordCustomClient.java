package uk.gov.pmrv.api.user.core.service.auth;

import lombok.RequiredArgsConstructor;
import lombok.extern.log4j.Log4j2;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;
import uk.gov.netz.api.common.utils.KeycloakCustomClientUtilsProvider;
import uk.gov.netz.api.common.exception.BusinessException;
import uk.gov.netz.api.common.exception.ErrorCode;
import uk.gov.netz.api.restclient.RestClientApi;
import uk.gov.pmrv.api.user.core.domain.enumeration.KeycloakValidatePasswordRestEndPointEnum;
import uk.gov.pmrv.api.user.core.domain.enumeration.PasswordPolicyErrorCodeEnum;
import uk.gov.pmrv.api.user.core.domain.model.keycloak.KeycloakPasswordValidationError;
import uk.gov.pmrv.api.user.core.domain.model.keycloak.KeycloakPasswordValidationResponse;
import uk.gov.pmrv.api.user.core.domain.model.keycloak.KeycloakValidatePasswordRequest;

import java.util.List;

@Log4j2
@Component
@RequiredArgsConstructor
public class KeycloakValidatePasswordCustomClient {

    private static final String SERVICE_UNAVAILABLE_MESSAGE = "Password check service is temporarily unavailable. Try again.";

    private final RestTemplate restTemplate;
    private final KeycloakCustomClientUtilsProvider keycloakCustomClientUtilsProvider;


    public KeycloakPasswordValidationResponse validatePassword(String password) {

        RestClientApi appRestApi = RestClientApi.builder()
                .uri(UriComponentsBuilder
                        .fromUriString(keycloakCustomClientUtilsProvider.realmEndpointUrl())
                        .path(KeycloakValidatePasswordRestEndPointEnum.KEYCLOAK_VALIDATE_PASSWORD.getPath())
                        .build()
                        .toUri())
                .restEndPoint(KeycloakValidatePasswordRestEndPointEnum.KEYCLOAK_VALIDATE_PASSWORD)
                .headers(keycloakCustomClientUtilsProvider.httpHeaders())
                .body(KeycloakValidatePasswordRequest.builder().password(password).build())
                .restTemplate(restTemplate)
                .build();

        ResponseEntity<KeycloakPasswordValidationResponse> res;
        try {
            res = appRestApi.performApiCall();
        } catch (HttpClientErrorException e) {
            log.error(e.getMessage());
            throw new BusinessException(ErrorCode.INTERNAL_SERVER, e);
        } catch (HttpServerErrorException e) {
            if (e.getStatusCode() != HttpStatus.SERVICE_UNAVAILABLE) {
                throw e;
            }
            log.warn("Keycloak password validation is temporarily unavailable: {}", e.getMessage());
            return serviceUnavailableResponse();
        }

        return res.getBody();
    }

    private KeycloakPasswordValidationResponse serviceUnavailableResponse() {
        return KeycloakPasswordValidationResponse.builder()
                .valid(false)
                .errors(List.of(KeycloakPasswordValidationError.builder()
                        .code(PasswordPolicyErrorCodeEnum.PWNED_SERVICE_UNAVAILABLE)
                        .message(SERVICE_UNAVAILABLE_MESSAGE)
                        .build()))
                .build();
    }

}
