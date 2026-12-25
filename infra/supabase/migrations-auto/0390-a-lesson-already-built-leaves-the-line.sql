-- =============================================================================
-- 0390 -- a lesson already built leaves the line
-- =============================================================================
-- Darrell 2026-12-24, on "Lessons sent, waiting over three days to be built: 107":
-- "We should be able to clear this quickly." MEASURED: 115 rows waited and 92 of
-- them were lessons on main. The sessions that wrote them never marked the note, so
-- the tower kept writing them again (616 failed builds). (DR-2343)
--
-- lesson_is_built() marks one. The builder calls it by itself from now on
-- (lesson_builder.py mark_shipped). The list below is the 92, each read from the
-- lesson's own file. No phone rings for them: they are not news.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.lesson_is_built(p_row uuid, p_lesson text, p_day date) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  UPDATE agent_inbox SET tags = (tags - 'lesson-building' - 'build-failed' - 'awaiting-review' - 'build-first')
         || jsonb_build_array('lesson-captured', 'lesson-published', 'lesson-id:' || p_lesson, 'build:published@' || to_char(p_day, 'YYYY-MM-DD') || 'T12:00:00Z')
   WHERE id = p_row AND tags ? 'lesson' AND NOT (tags ? 'lesson-captured');
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n > 0;
END $$;
REVOKE ALL ON FUNCTION public.lesson_is_built(uuid, text, date) FROM PUBLIC, anon, authenticated;

DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('2e7ef925-2f1c-4029-9b2f-fcd11d4a215e'::uuid, 'sov119-words-easy-to-be-understood', '2026-12-09'),
    ('082adc70-d145-4e67-a8c9-89f0af6fe639'::uuid, 'sov126-a-mans-gift-maketh-room-for-him', '2026-12-15'),
    ('0d659ae2-e1f8-4ca7-992f-1e07839d23ec'::uuid, 'sov127-the-honour-of-kings-is-to-search-out-a-matter', '2026-12-15'),
    ('1eb8fc8c-3d57-40b8-a711-ec1bd43673ab'::uuid, 'll404-remove-not-the-ancient-landmark-tuscaloosa-the-black-warrior', '2026-12-15'),
    ('5b3a0292-03e5-4999-97e0-c24ad228403d'::uuid, 'll403-let-him-that-glorieth-glory-in-this-borrowed-glory-and-the', '2026-12-15'),
    ('7e8441f1-062b-4027-b76f-457d8a84c2bb'::uuid, 'll402-i-was-sick-and-ye-visited-me-hoffmans-numbers-health-care', '2026-12-15'),
    ('ca65e006-a08c-4bbf-82a8-26175308bedf'::uuid, 'll405-weighed-in-the-balances-the-bar-exam-scores-and-the-judges', '2026-12-15'),
    ('48296902-b17a-40e1-b317-06fc8e73f099'::uuid, 'sov128-and-experience-hope', '2026-12-16'),
    ('e5b2bf41-060d-4e3b-8758-89e7286ac410'::uuid, 'll412-he-was-laid-in-iron-the-second-middle-passage-and-the', '2026-12-16'),
    ('5aad8d20-977d-4995-aad5-f2051bec35a5'::uuid, 'll486-speak-to-my-brother-a-fathers-will-two-sons-and-the', '2026-12-18'),
    ('0515d206-4d2c-4410-9643-6bddd6c3e72d'::uuid, 'll501-lest-thy-brother-should-seem-vile-the-sentence-that-never', '2026-12-19'),
    ('0dc2ecb5-d907-4014-a15b-59a7543edcdf'::uuid, 'll490-treasure-in-the-dwelling-of-the-wise-the-five-thousand', '2026-12-19'),
    ('12fcc872-5d36-4a2e-ab9d-bbbb427c60f4'::uuid, 'sov130-one-thing-is-needful', '2026-12-19'),
    ('2b099636-37f8-4ba1-a4ad-05c9599c4b0f'::uuid, 'll511-comfort-one-another-with-these-words-the-catching-up-read-as', '2026-12-19'),
    ('2e6a831d-ff2c-4f5a-b185-f9284aadd19e'::uuid, 'll502-he-shall-judge-the-poor-of-the-people-the-measure-every', '2026-12-19'),
    ('32f11d3e-886f-4238-9c73-119d622d656b'::uuid, 'll503-she-considereth-a-field-and-buyeth-it-the-corner-store-the', '2026-12-19'),
    ('366e0bb6-14cb-45cc-8aff-f52120ed5c09'::uuid, 'll495-they-overcame-him-by-the-blood-of-the-lamb-the-birth-seen', '2026-12-19'),
    ('37a0e800-3666-4400-bae0-83c92a384b16'::uuid, 'll505-yet-no-man-remembered-that-same-poor-man-the-distiller-who', '2026-12-19'),
    ('58a0120d-100f-4578-80ed-589483330453'::uuid, 'll504-it-is-good-that-a-man-bear-the-yoke-in-his-youth-learning', '2026-12-19'),
    ('6c13c22e-29f7-4bd8-b94e-e86293f5b153'::uuid, 'sov132-if-the-watchman-see-the-sword-come', '2026-12-19'),
    ('6d03948b-9354-4157-bc6c-935e5bd27ef2'::uuid, 'll497-changed-the-glory-into-an-image-when-a-people-is-made-divine', '2026-12-19'),
    ('7e427866-0642-44dd-b771-38c791adb56e'::uuid, 'll494-exact-no-more-than-that-which-is-appointed-the-fixed-payment', '2026-12-19'),
    ('809ae7b5-a7e7-4b47-9c14-edddd1a77964'::uuid, 'll510-before-abraham-was-i-am-what-jesus-said-of-himself-the', '2026-12-19'),
    ('823385ea-0b21-49f3-b7f7-e45979d00ffd'::uuid, 'll506-one-manner-of-law-the-word-person-in-the-fourteenth', '2026-12-19'),
    ('87d303ea-6b84-413e-b3be-d8be8b9d87bc'::uuid, 'sov133-ask-for-the-old-paths', '2026-12-19'),
    ('909ac564-ef5a-47ea-8487-f4dac077a163'::uuid, 'll507-she-judged-israel-at-that-time-women-who-lead-the-multitude', '2026-12-19'),
    ('99767162-a806-4611-9538-55b5242b6d5d'::uuid, 'll499-precept-upon-precept-the-verse-read-in-its-chapter-and-the', '2026-12-19'),
    ('b4c984ae-e237-4ecb-99a5-d44bc5f2a3b9'::uuid, 'll498-i-am-black-but-comely-anne-boleyns-complexion-the-old', '2026-12-19'),
    ('cd91bc8c-ff98-4d38-8ba1-b08c194b06b9'::uuid, 'sov131-let-us-rise-up-and-build', '2026-12-19'),
    ('da993edf-d918-4935-99d2-381e8fbad32b'::uuid, 'll500-if-ye-bite-and-devour-one-another-a-death-mourned-not-used', '2026-12-19'),
    ('dbfbb583-b1a6-4e11-ac80-7787c5c75be3'::uuid, 'll496-he-that-is-higher-than-the-highest-regardeth-the-process', '2026-12-19'),
    ('e28d6fe2-67c1-453b-9cb4-ca92d9f748ef'::uuid, 'll508-rooted-and-built-up-steady-legs-the-weak-side-trained-first', '2026-12-19'),
    ('e6c106e8-6c45-4d02-b28a-bb811933b1e4'::uuid, 'll492-by-faith-enoch-was-translated-the-watchers-the-giants-and', '2026-12-19'),
    ('13c16792-b75c-4693-8e78-f4cbad507ed9'::uuid, 'll514-ye-are-of-more-value-than-many-sparrows-a-rookies-draft-slot', '2026-12-20'),
    ('451270bd-4695-46ab-93d0-5c99217a48e6'::uuid, 'sov134-write-the-vision-and-make-it-plain', '2026-12-20'),
    ('089cbe0a-397a-4447-a820-0f2c43442869'::uuid, 'll535-faithful-and-true-the-rider-on-the-white-horse-the-stone-cut', '2026-12-22'),
    ('08ce8e1f-3299-417f-80ac-d186320a417a'::uuid, 'll548-freely-ye-have-received-freely-give-a-small-tool-given-away', '2026-12-22'),
    ('2093f3f6-893d-4ee0-bcac-d0cba53ad90b'::uuid, 'll555-diligent-in-his-business-selling-honest-work-to-the', '2026-12-22'),
    ('468c8ab5-a370-45b4-936b-c2f6c13b7303'::uuid, 'll542-justice-and-judgment-are-the-habitation-of-thy-throne-one', '2026-12-22'),
    ('490634c1-9eb2-45cf-9074-91a729902a75'::uuid, 'sov138-there-was-no-smith-found-throughout-all-the-land', '2026-12-22'),
    ('6336586b-24f9-49b4-91d8-45a4e11813f9'::uuid, 'sov140-he-digged-deep-and-laid-the-foundation-on-a-rock', '2026-12-22'),
    ('64a49ccb-5f8a-4ad8-b3eb-70ae357d93c3'::uuid, 'll558-be-thou-diligent-to-know-the-state-of-thy-flocks-what-lasts', '2026-12-22'),
    ('6ae7a78e-69f4-4577-91e1-47edb0a5e2a3'::uuid, 'll547-the-labourer-is-worthy-of-his-hire-who-built-the-land-the', '2026-12-22'),
    ('9a554748-a846-4ed0-abb4-799470562634'::uuid, 'll537-by-one-offering-the-sacrifice-made-to-cease-and-marking', '2026-12-22'),
    ('9c7f4dd1-a53b-4af8-8960-4891078f39df'::uuid, 'll548-freely-ye-have-received-freely-give-a-small-tool-given-away', '2026-12-22'),
    ('9d3abc47-62b7-46fa-9488-b8701889f841'::uuid, 'll550-woe-unto-them-that-decree-unrighteous-decrees-when-hatred', '2026-12-22'),
    ('a7e0772f-3078-4b91-b854-a017ba769b50'::uuid, 'll532-he-removeth-kings-a-former-secretary-of-state-on-rivals', '2026-12-22'),
    ('b852dd1b-eff9-43e0-8a9e-eb535861e47f'::uuid, 'll534-should-not-i-spare-nineveh-the-sign-of-jonah-the-seed-that', '2026-12-22'),
    ('dc6218e2-0cd9-4216-840a-86ef0dd248f8'::uuid, 'sov141-let-another-man-praise-thee', '2026-12-22'),
    ('083ed999-1537-4d6a-8c54-9453b413289d'::uuid, 'll589-the-people-had-a-mind-to-work-black-capitalism-in-1968-a', '2026-12-23'),
    ('0a2a949d-a0dc-4348-9803-6c47802ca327'::uuid, 'll586-lying-lips-are-abomination-a-senate-hearing-on-chips-and', '2026-12-23'),
    ('0b741281-481f-4c35-a4ec-e1608f12faea'::uuid, 'll567-blessed-be-egypt-my-people-and-assyria-the-work-of-my-hands', '2026-12-23'),
    ('13eca97d-00df-45f6-8c7d-05bcfc30a1f4'::uuid, 'll574-no-man-can-serve-two-masters-two-full-time-jobs-one-set-of', '2026-12-23'),
    ('1d96d3a1-3fb2-4fb6-9c65-2280a9e6399e'::uuid, 'll587-rather-reprove-them-a-second-records-bill-a-veto-overturned', '2026-12-23'),
    ('24d81a6e-950c-4e64-a523-2b02904621af'::uuid, 'sov144-rejoice-in-his-own-works', '2026-12-23'),
    ('2b43de8d-b6b0-45ec-bff8-7ac1e9a5ecb2'::uuid, 'll584-unto-them-were-committed-the-oracles-who-chose-the-sixty-six', '2026-12-23'),
    ('2ebf254f-ce99-4aa7-9512-6e8af445d6a3'::uuid, 'll585-until-the-time-that-his-word-came-nineteen-years-laid-in', '2026-12-23'),
    ('2f70c6cc-d3f8-4add-b217-098d45eb8d1b'::uuid, 'll586-lying-lips-are-abomination-a-senate-hearing-on-chips-and', '2026-12-23'),
    ('32753b54-86d6-4cee-acfd-2e09fe4b75da'::uuid, 'll594-weep-with-them-that-weep-which-deaths-a-country-mourns-the', '2026-12-23'),
    ('32dc7044-4fb2-4845-b305-eac221227cfd'::uuid, 'll590-after-their-families-a-reported-plan-for-the-2030-census-a', '2026-12-23'),
    ('345db6de-3e60-42d6-96b8-f2cc7676c62e'::uuid, 'll587-rather-reprove-them-a-second-records-bill-a-veto-overturned', '2026-12-23'),
    ('46764d12-3798-49bb-8d9b-c34be81d025e'::uuid, 'll559-when-thy-son-asketh-thee-in-time-to-come-the-whole-history', '2026-12-23'),
    ('4969a81a-2cae-41ee-b3c8-d68188af326b'::uuid, 'll569-he-formed-it-to-be-inhabited-a-home-built-to-be-lived-in-and', '2026-12-23'),
    ('50e29535-8c8e-401e-829c-36eaf642a2ff'::uuid, 'll588-the-heads-thereof-judge-for-reward-a-summit-at-the', '2026-12-23'),
    ('70239f94-dcbe-4e23-acd9-53f6742d605f'::uuid, 'll579-praying-always-with-all-prayer-in-the-spirit-what-the-word', '2026-12-23'),
    ('748d4509-9242-4e33-a7d2-197d2a2bd5aa'::uuid, 'll598-the-parents-for-the-children-breaking-the-plate-at-eighteen', '2026-12-23'),
    ('81705799-49bb-4095-88bb-ee9a8d456a3d'::uuid, 'll576-in-the-sweat-of-thy-face-the-work-a-man-does-and-the', '2026-12-23'),
    ('8cccd046-64b0-4f95-91ed-a847d163e108'::uuid, 'll568-feed-the-flock-not-by-force-how-the-word-measures-a-shepherd', '2026-12-23'),
    ('9754efa4-3a57-4dbb-abb2-bb2557132972'::uuid, 'sov142-in-the-multitude-of-counsellors-there-is-safety', '2026-12-23'),
    ('99d22df1-ce65-4b7e-b7a0-71144a78941f'::uuid, 'll577-whosoever-will-foreknew-and-predestinated-in-their-order-the', '2026-12-23'),
    ('a00b8e85-7e1e-423e-8569-88588e702fdc'::uuid, 'll570-no-respecter-of-persons-the-license-files-at-the-gate-to-the', '2026-12-23'),
    ('a1e7c9ea-a563-430c-9a6d-d18af3cc7071'::uuid, 'll591-prove-all-things-a-warning-about-an-injection-a-guide-for', '2026-12-23'),
    ('a404ef98-4682-4cb8-a6ab-81094fa83d4f'::uuid, 'll595-iron-sharpeneth-iron-two-friends-from-one-prison-camp-a-boy', '2026-12-23'),
    ('a4f0eb7a-ab42-46f4-912c-33c2bed0fa47'::uuid, 'll578-thou-shalt-have-no-other-gods-before-me-the-classroom-of-the', '2026-12-23'),
    ('a9f0fe6f-6d17-45f5-b838-9323749c163a'::uuid, 'll581-if-the-iron-be-blunt-staying-a-craftsman-when-the-tools', '2026-12-23'),
    ('aa887175-87f4-4ffe-bba6-5ac27846f035'::uuid, 'll597-through-wisdom-is-an-house-builded-fifty-years-of-a-music', '2026-12-23'),
    ('ac6d1f89-99a4-4e52-8e30-05f722b37294'::uuid, 'll596-empty-swept-and-garnished-strongholds-a-moment-of', '2026-12-23'),
    ('b2b400ac-3376-49f4-96b5-552e8d84c87b'::uuid, 'sov143-sitteth-not-down-first-and-counteth-the-cost', '2026-12-23'),
    ('b3e8e97f-b0c5-43a1-ad13-ea7f6290288d'::uuid, 'll572-the-servant-which-is-escaped-the-cry-for-freedom-and-the-law', '2026-12-23'),
    ('b604fa4e-d125-4b2b-8971-25f7458e10a1'::uuid, 'll575-put-not-your-trust-in-princes-the-empty-seat-at-the-g20-and', '2026-12-23'),
    ('e9a5fec5-2fdf-4b9c-a0a5-572c8d84aba1'::uuid, 'll583-one-witness-shall-not-rise-up-witchcraft-a-rumor-and-the', '2026-12-23'),
    ('f3ec21c4-0302-493f-a007-0a049591b64b'::uuid, 'll587-rather-reprove-them-a-second-records-bill-a-veto-overturned', '2026-12-23'),
    ('fe97f2a1-f477-4f69-a01e-f4ed7d8f0e38'::uuid, 'll571-the-land-is-mine-forty-acres-through-eight-documents-titles', '2026-12-23'),
    ('19f0abbe-8749-4fe2-a7c6-ce61678f1ac4'::uuid, 'll614-get-wisdom-get-understanding-a-city-budget-the-libraries-it', '2026-12-24'),
    ('3695f32a-f3b9-4f61-8c53-514fffc00077'::uuid, 'll612-of-one-blood-all-nations-a-man-killed-on-a-subway-platform-a', '2026-12-24'),
    ('37d2d516-4e37-420e-9289-a62b8d779250'::uuid, 'll619-greater-is-he-that-is-in-you-the-unseen-world-without', '2026-12-24'),
    ('8275c3eb-1947-4e5a-8ed5-6baf4df6e8fd'::uuid, 'll620-the-life-is-in-the-blood-vampire-tales-blood-rituals-and-the', '2026-12-24'),
    ('87aa35b8-7f22-4efb-aefc-8ad7a48b60d9'::uuid, 'll611-his-children-are-blessed-after-him-a-fathers-fear-for-his', '2026-12-24'),
    ('a371b149-d285-4176-bc52-aad01aeaa147'::uuid, 'll613-the-simple-believeth-every-word-what-we-think-about-how-we', '2026-12-24'),
    ('de62ed99-5fca-4af0-b19f-43f37824170f'::uuid, 'll618-the-word-was-made-flesh-a-christmas-sermon-a-critic-and-not', '2026-12-24'),
    ('65241324-4953-4336-a2cf-df3d9965add1'::uuid, 'pm22-draw-it-out-the-question-under-the-question', '2026-12-25'),
    ('ddb412e8-a086-4170-9247-37f68268d9b0'::uuid, 'pm23-in-all-labour-there-is-profit', '2026-12-25')
  ) AS built (note, lesson, day) LOOP
    IF public.lesson_is_built(r.note, r.lesson, r.day::date) THEN
      DELETE FROM push_outbox WHERE dedupe_key LIKE 'lesson:%:published' AND created_at = now() AND sent_at IS NULL;
    END IF;
  END LOOP;
END $$;
