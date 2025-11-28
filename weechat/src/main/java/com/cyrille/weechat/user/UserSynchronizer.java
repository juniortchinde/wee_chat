package com.cyrille.weechat.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;


@Service
@RequiredArgsConstructor
@Slf4j
public class UserSynchronizer {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public void synchronizeWithIdp(Jwt token) {
        log.info("synchronizing user with idp" );
        getUserEmail(token).ifPresent(userEmail -> {
            log.info("synchronizing user with email {}", userEmail);
            Optional<User> optionalUser= userRepository.findByEmail(userEmail);
            User user = userMapper.fromTokenAttributes(token.getClaims());
            userRepository.save(user);
            optionalUser.ifPresent(value -> user.setId(optionalUser.get().getId()));
        });
    }

    private Optional<String> getUserEmail(Jwt token) {

        Map<String, Object> attribues = token.getClaims();
        if (attribues.containsKey("email")) {
            return Optional.of(attribues.get("email").toString());
        }
        return Optional.empty();
    }


}
