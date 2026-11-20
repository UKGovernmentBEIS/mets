package uk.gov.pmrv.api.user.core.transform;

import org.junit.jupiter.api.Test;
import org.mapstruct.factory.Mappers;
import uk.gov.pmrv.api.user.core.domain.dto.PasswordValidationErrorDTO;
import uk.gov.pmrv.api.user.core.domain.dto.PasswordValidationResponseDTO;
import uk.gov.pmrv.api.user.core.domain.enumeration.PasswordPolicyErrorCodeEnum;
import uk.gov.pmrv.api.user.core.domain.model.keycloak.KeycloakPasswordValidationError;
import uk.gov.pmrv.api.user.core.domain.model.keycloak.KeycloakPasswordValidationResponse;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PasswordValidityMapperTest {

    private final PasswordValidityMapper mapper = Mappers.getMapper(PasswordValidityMapper.class);

    @Test
    void toPasswordValidationResponseDTO_valid() {
        KeycloakPasswordValidationResponse response = KeycloakPasswordValidationResponse.builder()
                .valid(true)
                .errors(List.of())
                .build();

        PasswordValidationResponseDTO result = mapper.toPasswordValidationResponseDTO(response);

        assertThat(result).isEqualTo(PasswordValidationResponseDTO.builder()
                .valid(true)
                .errors(List.of())
                .build());
    }

    @Test
    void toPasswordValidationResponseDTO_with_errors() {
        KeycloakPasswordValidationResponse response = KeycloakPasswordValidationResponse.builder()
                .valid(false)
                .errors(List.of(
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.INVALID_MIN_LENGTH, "Password is too short"),
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.WEAK, "Choose a stronger password")
                ))
                .build();

        PasswordValidationResponseDTO result = mapper.toPasswordValidationResponseDTO(response);

        assertThat(result.isValid()).isFalse();
        assertThat(result.getErrors()).containsExactly(
                createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum.INVALID_MIN_LENGTH, "Password is too short"),
                createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum.WEAK, "Choose a stronger password")
        );
    }

    @Test
    void toPasswordValidationResponseDTO_deduplicates_same_codes_except_other() {
        KeycloakPasswordValidationResponse response = KeycloakPasswordValidationResponse.builder()
                .valid(false)
                .errors(List.of(
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.WEAK, "message 1"),
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.WEAK, "message 2"),
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.INVALID_MAX_LENGTH, "message 3"),
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.PWNED_SERVICE_UNAVAILABLE, "message 4"),
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.OTHER, "message 5"),
                        createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum.OTHER, "message 6")
                ))
                .build();

        PasswordValidationResponseDTO result = mapper.toPasswordValidationResponseDTO(response);

        assertThat(result.isValid()).isFalse();
        assertThat(result.getErrors()).containsExactly(
                createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum.WEAK, "message 1"),
                createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum.INVALID_MAX_LENGTH, "message 3"),
                createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum.PWNED_SERVICE_UNAVAILABLE, "message 4"),
                createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum.OTHER, "message 5"),
                createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum.OTHER, "message 6")
        );
    }

    @Test
    void toPasswordValidationResponseDTO_null_errors() {
        KeycloakPasswordValidationResponse response = KeycloakPasswordValidationResponse.builder()
                .valid(true)
                .errors(null)
                .build();

        PasswordValidationResponseDTO result = mapper.toPasswordValidationResponseDTO(response);

        assertThat(result.isValid()).isTrue();
        assertThat(result.getErrors()).isNull();
    }

    private KeycloakPasswordValidationError createKeycloakPasswordValidationError(PasswordPolicyErrorCodeEnum code,
                                                                                  String message) {
        return KeycloakPasswordValidationError.builder()
                .code(code)
                .message(message)
                .build();
    }

    private PasswordValidationErrorDTO createPasswordValidationErrorDTO(PasswordPolicyErrorCodeEnum code,
                                                                        String message) {
        return PasswordValidationErrorDTO.builder()
                .code(code)
                .message(message)
                .build();
    }
}
