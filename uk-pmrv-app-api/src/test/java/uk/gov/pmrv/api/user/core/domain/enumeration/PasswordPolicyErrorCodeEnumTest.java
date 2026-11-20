package uk.gov.pmrv.api.user.core.domain.enumeration;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.assertj.core.api.Assertions.assertThat;

class PasswordPolicyErrorCodeEnumTest {

    @ParameterizedTest
    @CsvSource({
            "invalidPasswordMinLengthMessage, INVALID_MIN_LENGTH",
            "invalidPasswordMaxLengthMessage, INVALID_MAX_LENGTH",
            "invalidPasswordStrengthMessage, WEAK",
            "invalidPasswordPwnedMessage, WEAK",
            "invalidPasswordPwnedServiceUnavailableMessage, PWNED_SERVICE_UNAVAILABLE",
            "invalidPasswordRegexBlacklistMessage, OTHER",
            "unknownMessage, OTHER"
    })
    void fromValue(String keycloakError, PasswordPolicyErrorCodeEnum expected) {
        assertThat(PasswordPolicyErrorCodeEnum.fromValue(keycloakError)).isEqualTo(expected);
    }

}
